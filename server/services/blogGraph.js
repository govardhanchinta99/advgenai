require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");
const {
    StateGraph,
    Annotation,
    START,
    END,
    MemorySaver,
    Command,
    interrupt,
} = require("@langchain/langgraph");

const { ObjectId} = require("mongodb");
const { getDB } = require("../config/db");

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY});

function parseJson(text) {
    try {
        return JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch {
        return null;
    }
}

const BlogState = Annotation.Root({
    topic:                  Annotation(),
    outline:                Annotation(),
    draft:                  Annotation(),
    seoTitle:               Annotation(),
    metaDescription:        Annotation(),
    slug:                   Annotation(),
    feedback:               Annotation(),
    status:                 Annotation(),
    blogId:                 Annotation(),
    revisionCount:          Annotation(),
    decision:               Annotation(),
});

async function outlineNode (state) {
    const prompt =
    `You are an SEO content strategist for SHOPMATE, an e-commerce store.\n`
    +
    `Write a structured blog outline for the topic: "${state.topic}".\n` +
    `Use markdown with H2/H3 headings and a one-line note under each heading.\n` +
    `Return ONLY the outline markdown, nothing else.`;

    const result = await genAI.models.generateContent(
        {
            model: "gemini-2.5-flash",
            contents: prompt
        }
    );
    const outline = (result.text || '').trim();
    if (!outline) {
        throw new Error("Outline generation returned an empty response");
    }
    return { outline };
}

async function draftNode(state) {
    let productMediaContext = '';
    try {
        const products = await getDB()
            .collection('products')
            .find({ image: { $regex: '^https?://' } })
            .project({ name: 1, category: 1, price: 1, image: 1 })
            .limit(12)
            .toArray();
        if (products.length > 0) {
            productMediaContext =
                'Available ShopMATE product images you can embed in markdown using ![Alt text](url) when relevant:\n' +
                products
                    .map((p) => `- ${p.name} (${p.category}, $${p.price}): ${p.image}`)
                    .join('\n') +
                '\n\n';
        }
    } catch {
        productMediaContext = '';
    }

    const prompt =
    'You are an expert SEO content writer for SHOPMATE, an e-commerce store.\n' +
    `Topic: "${state.topic}"\n\n` +
    `Outline:\n${state.outline}\n\n` +
    productMediaContext +
    (state.feedback
        ? `Revise your PREVIOUS draft to address the user's feedback.\n` +
        `Previous draft:\n${state.draft}\n\nUser feedback:\n${state.feedback}\n\n`
        : "") +
        'Write the full blog post in markdown, naturally using the target keywords. ' +
        'Only use image URLs provided above (do not invent fake URLs).\n' +
        'Return ONLY a JSON object (no markdown fences) with:\n' +
        '{\n' +
        ' "seoTitle": "The SEO-optimized title (<= 60 chars)",\n' +
        ' "metaDescription": "A meta description (<= 155 chars)",\n' +
        ' "slug": "a-url-friendly-slug", \n' +
        ' "content": "The full blog post in markdown"\n' +
        '}\n';
    
    const result = await genAI.models.generateContent(
        {
            model: "gemini-2.5-flash",
            contents: prompt
        }
    );
    const parsed = parseJson(result.text || '') || {};
    const draft = (parsed.content || '').trim();
    if (!draft) {
        throw new Error('Draft generation returned empty content.');
    }
    const seoTitle = parsed.seoTitle || state.seoTitle || state.topic;
    const metaDescription = parsed.metaDescription || state.metaDescription || '';
    const slug = parsed.slug || state.slug || state.topic.toLowerCase().replace(/\s+/g, '-');

    return {
        draft,
        seoTitle,
        metaDescription,
        slug,
        revisionCount: (state.revisionCount || 0) + 1,
    };
}

async function saveDraftNode(state) {
    const db = getDB();
    await db.collection('blogs').updateOne(
        { _id: new ObjectId(state.blogId) },
        {
            $set: {
                outline: state.outline,
                draft: state.draft,
                seoTitle: state.seoTitle,
                metaDescription: state.metaDescription,
                slug: state.slug,
                status: 'in_review',
                revisionCount: state.revisionCount,
                updatedAt: new Date(),
            }
        },
    );
    return { status: 'in_review' };
}

async function reviewNode(state) {
    const decision = interrupt({
        type: 'review',
        blogId: state.blogId,
        outline: state.outline,
        draft: state.draft,
        revisionCount: state.revisionCount,
    });

    if (decision && decision.action === 'approve') {
        return { decision: 'approve', status: 'approved' };
    }

    return {
        decision: 'reject',
        feedback: (decision && decision.feedback) || '',
        status: 'draft',
    };
}

async function publishNode(state) {
    const now = new Date();
    await getDB()
      .collection('blogs')
      .updateOne(
        { _id: new ObjectId(state.blogId) },
        { $set: { status: 'published', publishedAt: now, updatedAt: now } }
      );
      return { status: 'published' };
}

function routeAfterReview(state) {
    return state.decision === 'approve' ? 'approve' : 'reject';
}


const graph  = new StateGraph(BlogState)
    .addNode('outline_node', outlineNode)
    .addNode('draft_node', draftNode)
    .addNode('save_draft', saveDraftNode)
    .addNode('review', reviewNode)
    .addNode('publish', publishNode)
    .addEdge(START, 'outline_node')
    .addEdge('outline_node', 'draft_node')
    .addEdge('draft_node', 'save_draft')
    .addEdge('save_draft', 'review')
    .addConditionalEdges('review', routeAfterReview, {
        approve: 'publish',
        reject: 'draft_node',
    })
    .addEdge('publish', END)
    .compile({ checkpointer: new MemorySaver() });

async function startRun(threadId, input) {
    return graph.invoke(
        input,
        { configurable: { thread_id: threadId } }
    );
}
    

async function resumeRun(threadId, resumeValue, blogDoc = null) {
    const config = { configurable: { thread_id: threadId } };
    const snapshot = await graph.getState(config);

    if (snapshot && Array.isArray(snapshot.next) && snapshot.next.length > 0) {
        return graph.invoke(
            new Command({ resume: resumeValue }),
            config
        );
    }

    // Fallback when MemorySaver lost in-memory checkpoints (e.g. after server restart/sleep)
    if (!blogDoc) {
        throw new Error("Blog workflow state not found in memory and no blog record provided.");
    }

    const blogId = blogDoc._id.toString();
    if (resumeValue && resumeValue.action === 'approve') {
        return publishNode({ blogId });
    }

    const nextDraft = await draftNode({
        topic: blogDoc.topic,
        outline: blogDoc.outline,
        draft: blogDoc.draft,
        seoTitle: blogDoc.seoTitle,
        metaDescription: blogDoc.metaDescription,
        slug: blogDoc.slug,
        feedback: (resumeValue && resumeValue.feedback) || '',
        revisionCount: blogDoc.revisionCount || 1,
        blogId,
    });

    return saveDraftNode({
        blogId,
        outline: blogDoc.outline,
        ...nextDraft,
    });
}

module.exports = {startRun, resumeRun}