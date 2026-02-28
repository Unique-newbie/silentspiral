"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { stripe } from "@/lib/api";
import { ArrowRight, Check, Sparkles, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PricingPage() {
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleUpgrade = async () => {
        if (!user || !token) {
            router.push("/login?redirect=/pricing");
            return;
        }

        try {
            setLoading(true);
            const res = await stripe.createCheckoutSession(token);
            if (res.url) {
                window.location.href = res.url;
            }
        } catch (err: any) {
            console.error(err);
            alert(err.message || "Failed to initiate checkout");
        } finally {
            setLoading(false);
        }
    };

    const isPremium = user?.tier === "premium";

    return (
        <div className="min-h-screen bg-slate-50 py-20 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
                        Deepen Your <span className="text-indigo-600">Reflection</span>
                    </h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Unlock advanced insights, long-term trends, and seamless data portability with Silent Spiral Premium.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {/* Free Tier */}
                    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col">
                        <h3 className="text-2xl font-semibold text-slate-800 mb-2">Basic</h3>
                        <p className="text-slate-500 mb-6">Everything you need for daily mindfulness.</p>
                        <div className="text-4xl font-bold text-slate-800 mb-8">
                            $0<span className="text-lg font-normal text-slate-500">/mo</span>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            {[
                                "Unlimited daily journal entries",
                                "Emotion detection & MicroDiary",
                                "Weekly reflection summaries",
                                "Personalized journaling prompts",
                                "Basic activity heatmaps",
                            ].map((feature, i) => (
                                <li key={i} className="flex items-start">
                                    <Check className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                                    <span className="text-slate-600">{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <Link
                            href={user ? "/dashboard" : "/register"}
                            className="mt-auto block w-full py-3 px-4 bg-slate-100 text-slate-800 font-medium rounded-xl text-center hover:bg-slate-200 transition-colors"
                        >
                            {user ? "Go to Dashboard" : "Get Started for Free"}
                        </Link>
                    </div>

                    {/* Premium Tier */}
                    <div className="bg-gradient-to-b from-indigo-50 to-white rounded-3xl p-8 border-2 border-indigo-500 shadow-xl relative flex flex-col transform md:-translate-y-4">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                            <Sparkles className="w-4 h-4 mr-1.5" /> Recommended
                        </div>

                        <h3 className="text-2xl font-semibold text-slate-800 mb-2">Premium PRO</h3>
                        <p className="text-slate-600 mb-6">For those seeking deeper self-awareness.</p>
                        <div className="text-4xl font-bold text-indigo-600 mb-8">
                            $9<span className="text-lg font-normal text-slate-500">/mo</span>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            {[
                                "Everything in Basic",
                                "Monthly long-term emotion trends",
                                "Semantic theme clustering (Coming soon)",
                                "Full personal data export (JSON)",
                                "Export Entry Stories as Video (Coming soon)",
                                "Priority support",
                            ].map((feature, i) => (
                                <li key={i} className="flex items-start">
                                    <Zap className={`w-5 h-5 mr-3 shrink-0 ${i === 0 ? "text-indigo-400" : "text-indigo-600"}`} />
                                    <span className={i === 0 ? "text-slate-500 italic" : "text-slate-700 font-medium"}>{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={handleUpgrade}
                            disabled={loading || isPremium}
                            className={`mt-auto w-full py-4 px-4 rounded-xl font-medium transition-all flex items-center justify-center ${isPremium
                                    ? "bg-emerald-100 text-emerald-700 cursor-not-allowed"
                                    : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg"
                                }`}
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : isPremium ? (
                                <>
                                    <Check className="w-5 h-5 mr-2" /> You're on Premium
                                </>
                            ) : (
                                <>
                                    Upgrade to Premium <ArrowRight className="w-5 h-5 ml-2" />
                                </>
                            )}
                        </button>
                        {isPremium && (
                            <p className="text-center text-sm text-slate-500 mt-4">
                                Manage your subscription in <Link href="/settings" className="text-indigo-600 hover:underline">Settings</Link>.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
