import React from "react";
import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="hero-panel text-white py-24 px-4 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
            <span className="bg-blue-500/20 hero-accent text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border border-blue-500/30">
            Smart Queue Platform
          </span>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight leading-tight">
            Skip the Line. <span className="hero-accent">Save Your Time.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">
            QueueLess helps customers join queues remotely, track their live position and manage appointments without wasting hours waiting in overcrowded spaces.
          </p>
          <div className="flex justify-center gap-4 pt-4">
            <Link
              to="/client/join-queue"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold text-lg shadow-xl transition transform hover:-translate-y-0.5"
            >
              Join a Queue
            </Link>
            <Link
              to="/login"
              className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-8 py-3.5 rounded-xl font-bold text-lg transition"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-extrabold text-center mb-12">How QueueLess Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { step: "01", title: "Select Service", desc: "Browse available services and locations." },
            { step: "02", title: "Join Queue", desc: "Get a virtual ticket instantly from your phone." },
            { step: "03", title: "Track Position", desc: "Monitor live wait time without staying on site." },
            { step: "04", title: "Get Served", desc: "Arrive right when your number is called." },
          ].map((item, i) => (
            <div key={i} className="surface bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative stagger-item">
              <span className="text-4xl font-black text-blue-600/20 block mb-2">{item.step}</span>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-slate-600 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;