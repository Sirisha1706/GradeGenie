"use client";

import { useState } from "react";
import { Star, CheckCircle, Loader2 } from "lucide-react";

export default function FeedbackPage() {
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  // Submit mock feedback
  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackLoading(true);
    setTimeout(() => {
      setFeedbackLoading(false);
      setFeedbackSubmitted(true);
      setFeedbackText("");
    }, 800);
  };

  return (
    <div className="space-y-6 animate-slideup max-w-2xl">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Feedback</h1>
        <p className="text-slate-500 font-semibold mt-1">Help us make GradeGenie your ultimate teaching assistant</p>
      </div>

      {feedbackSubmitted ? (
        <div className="bg-white border border-emerald-100 rounded-2xl p-8 text-center flex flex-col items-center shadow-xs">
          <div className="h-14 w-14 bg-emerald-50 rounded-full flex items-center justify-center text-[#0f9f7d] mb-4">
            <CheckCircle className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Thank You For Your Feedback!</h3>
          <p className="text-slate-500 text-sm mt-2 font-semibold max-w-md leading-relaxed">
            We review every recommendation and suggestion to constantly improve our grading matching models and dashboard flows.
          </p>
          <button
            onClick={() => setFeedbackSubmitted(false)}
            className="mt-6 px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition-all"
          >
            Submit Another Response
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-150 rounded-2xl p-6 shadow-xs relative overflow-hidden">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Tell us your thoughts</h2>
          
          <form onSubmit={handleFeedbackSubmit} className="space-y-5">
            {/* Rating stars */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Overall Experience</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackRating(star)}
                    className="cursor-pointer focus:outline-none"
                  >
                    <Star 
                      className={`h-7 w-7 transition-all ${
                        star <= feedbackRating 
                          ? "fill-amber-400 text-amber-400 scale-105" 
                          : "text-slate-350 hover:text-amber-300"
                      }`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Suggestions */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Suggestions or Bug Reports</label>
              <textarea
                required
                rows={6}
                placeholder="What can we improve? Are you encountering issues or want features like canvas sync adjustments?"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="w-full px-4 py-3 bg-slate-55 border border-slate-200 focus:border-[#0f9f7d] focus:bg-white rounded-xl text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 font-medium resize-none"
              />
            </div>

            {/* Action */}
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={feedbackLoading}
                className="px-5 py-2.5 bg-[#0f9f7d] hover:bg-[#0c8568] text-white text-sm font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-sm"
              >
                {feedbackLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Feedback"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
