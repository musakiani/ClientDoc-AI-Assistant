import Link from 'next/link';
import { Bot, FileText, MessageSquare, Zap, Shield, Database, ArrowRight, CheckCircle } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-600 rounded-lg"><Bot className="h-5 w-5 text-white" /></div>
            <span className="font-bold text-gray-900">ClientDoc AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium">Sign In</Link>
            <Link href="/register" className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <Zap className="h-3.5 w-3.5" /> Powered by GPT, LangChain & Qdrant
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight max-w-4xl mx-auto">
          Turn Client Requirement Docs Into <span className="text-blue-600">Instant AI Answers</span>
        </h1>
        <p className="mt-6 text-xl text-gray-500 max-w-3xl mx-auto leading-relaxed">
          Upload client documents, ask questions, generate development plans, and manage private chat histories with an AI assistant powered by GPT-4, LangChain, LangGraph, MongoDB, and Qdrant.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register" className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors text-base">
            Start for free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="flex items-center gap-2 border border-gray-300 text-gray-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-gray-50 transition-colors text-base">
            Sign In
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Everything you need to manage client docs</h2>
            <p className="mt-4 text-gray-500 text-lg">From upload to insight, all in one platform.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: FileText, title: 'Smart Document Upload', desc: 'Upload PDF, DOCX, and TXT files. The AI parses, chunks, and indexes everything automatically.', color: 'blue' },
              { icon: MessageSquare, title: 'Context-Aware Chat', desc: 'Ask questions and get accurate answers sourced directly from your client documents — never hallucinated.', color: 'green' },
              { icon: Database, title: 'Vector Search', desc: 'Powered by Qdrant vector database for lightning-fast semantic search across all client documents.', color: 'purple' },
              { icon: Shield, title: 'Client Isolation', desc: 'Every client\'s documents are kept completely separate. Zero cross-contamination between clients.', color: 'orange' },
              { icon: Zap, title: 'LangGraph Workflow', desc: 'Multi-step AI pipeline: validate → understand → retrieve → grade → generate. Structured and reliable.', color: 'yellow' },
              { icon: Bot, title: 'Dev Plan Generation', desc: 'Ask the AI to generate structured development plans, task lists, risk analyses, and timelines.', color: 'red' },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl bg-${color}-50 flex items-center justify-center mb-5`}>
                  <Icon className={`h-6 w-6 text-${color}-600`} />
                </div>
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">How it works</h2>
          <p className="mt-4 text-gray-500 text-lg">Three simple steps to get started.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-12">
          {[
            { step: '01', title: 'Upload Documents', desc: 'Admin uploads client requirement documents (PDF, DOCX, TXT). The system automatically processes and indexes them.' },
            { step: '02', title: 'Select a Client', desc: 'Users select a client from the dropdown. The AI is scoped exclusively to that client\'s documents.' },
            { step: '03', title: 'Ask & Analyze', desc: 'Chat with the AI to get requirement summaries, dev plans, task lists, risk analyses, and more.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6">{step}</div>
              <h3 className="font-semibold text-gray-900 text-xl mb-3">{title}</h3>
              <p className="text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="bg-slate-900 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white">Use cases</h2>
            <p className="mt-4 text-slate-400 text-lg">Built for development teams and project managers.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              'Get instant requirement summaries for onboarding new developers',
              'Generate structured development plans from client briefs',
              'Create task lists and sprint planning from requirement documents',
              'Identify missing information and ask targeted questions',
              'Analyze risks and suggest mitigation strategies',
              'Recommend tech stacks based on project requirements',
              'Share read-only chat links with clients for transparency',
              'Keep private chat history organized per client',
            ].map((uc) => (
              <div key={uc} className="flex items-start gap-3 bg-slate-800 rounded-xl p-5">
                <CheckCircle className="h-5 w-5 text-green-400 mt-0.5 shrink-0" />
                <p className="text-slate-300">{uc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center max-w-3xl mx-auto px-6">
        <h2 className="text-4xl font-bold text-gray-900">Ready to get started?</h2>
        <p className="mt-4 text-gray-500 text-lg">Create your account and upload your first client document in minutes.</p>
        <div className="mt-8 flex items-center justify-center gap-4 flex-wrap">
          <Link href="/register" className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
            Create free account <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="border border-gray-300 text-gray-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-gray-50 transition-colors">
            Sign In
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="p-1 bg-blue-600 rounded-md"><Bot className="h-3.5 w-3.5 text-white" /></div>
          <span className="font-medium text-gray-600">ClientDoc AI Assistant</span>
        </div>
        <p>Built with Next.js · MongoDB · Qdrant · OpenAI · LangChain · LangGraph</p>
      </footer>
    </div>
  );
}
