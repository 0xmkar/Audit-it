import { Link } from 'react-router-dom';
import { Shield, Zap, Lock, TrendingUp, ArrowRight, CheckCircle2, Users, FileCheck, Clock, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Landing() {
    const { isAuthenticated, isAuditor } = useAuth();

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative overflow-hidden section-padding">
                <div className="container-custom">
                    {/* Decorative Elements */}
                    <div className="absolute top-20 right-10 w-32 h-32 opacity-20">
                        <div className="w-full h-full border-4 border-orange-500 rounded-full animate-float"></div>
                    </div>
                    <div className="absolute top-40 left-20 w-24 h-24 opacity-20">
                        <Sparkles className="w-full h-full text-orange-500 animate-float" style={{ animationDelay: '1s' }} />
                    </div>
                    <div className="absolute bottom-20 right-1/4 w-28 h-28 opacity-10">
                        <div className="w-full h-full rotate-45">
                            <div className="w-full h-full border-4 border-gray-900"></div>
                            <div className="w-full h-full border-4 border-gray-900 translate-x-2 translate-y-2"></div>
                        </div>
                    </div>

                    <div className="relative z-10 text-center max-w-5xl mx-auto">
                        <div className="animate-fade-in">
                            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight">
                                Let's secure
                                <br />
                                <span className="relative inline-block">
                                    your vision
                                    <svg className="absolute -bottom-4 left-0 w-full" height="12" viewBox="0 0 300 12" fill="none">
                                        <path d="M2 10C50 5 100 2 150 5C200 8 250 7 298 10" stroke="#f97316" strokeWidth="4" strokeLinecap="round" />
                                    </svg>
                                </span>
                                <br />
                                to <span className="gradient-text">life</span>
                            </h1>

                            <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                                Professional smart contract audits powered by blockchain technology.
                                Secure your code before deployment with expert analysis.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                {!isAuthenticated ? (
                                    <>
                                        <Link to="/submit">
                                            <button className="btn-primary relative z-10 group">
                                                <span className="relative z-10 flex items-center gap-2">
                                                    Get Started
                                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                </span>
                                            </button>
                                        </Link>
                                        <button className="btn-outline">
                                            Learn More
                                        </button>
                                    </>
                                ) : isAuditor ? (
                                    <Link to="/auditor/dashboard">
                                        <button className="btn-primary relative z-10 group">
                                            <span className="relative z-10 flex items-center gap-2">
                                                Auditor Dashboard
                                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        </button>
                                    </Link>
                                ) : (
                                    <>
                                        <Link to="/submit">
                                            <button className="btn-primary relative z-10 group">
                                                <span className="relative z-10 flex items-center gap-2">
                                                    Submit Contract
                                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                </span>
                                            </button>
                                        </Link>
                                        <Link to="/dashboard">
                                            <button className="btn-outline">
                                                View Dashboard
                                            </button>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trust Indicators */}
            <section className="section-padding bg-gray-50">
                <div className="container-custom">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                        {[
                            { value: '500+', label: 'Audits Completed', icon: FileCheck },
                            { value: '98%', label: 'Success Rate', icon: TrendingUp },
                            { value: '50+', label: 'Expert Auditors', icon: Users },
                            { value: '$2.5B+', label: 'Value Secured', icon: Shield },
                        ].map((stat, index) => (
                            <div key={index} className="text-center animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 mb-4">
                                    <stat.icon className="w-8 h-8" />
                                </div>
                                <div className="text-4xl font-black mb-2">{stat.value}</div>
                                <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="section-padding">
                <div className="container-custom">
                    <div className="text-center mb-20">
                        <h2 className="text-5xl md:text-6xl font-black mb-6">
                            How it <span className="gradient-text">works</span>
                        </h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Three simple steps to secure your smart contracts
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                step: '01',
                                title: 'Submit Your Contract',
                                description: 'Upload your smart contract code and provide project details. Our system validates and queues your submission instantly.',
                                icon: FileCheck,
                                color: 'orange'
                            },
                            {
                                step: '02',
                                title: 'Expert Review',
                                description: 'Experienced auditors analyze your code for vulnerabilities, exploits, and best practices using advanced tools.',
                                icon: Shield,
                                color: 'blue'
                            },
                            {
                                step: '03',
                                title: 'Get Your Report',
                                description: 'Receive a comprehensive audit report with findings, severity ratings, and actionable remediation steps.',
                                icon: Lock,
                                color: 'green'
                            },
                        ].map((step, index) => (
                            <div key={index} className="card-modern hover-lift group">
                                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-${step.color}-100 text-${step.color}-600 mb-6 group-hover:scale-110 transition-transform duration-300`}>
                                    <step.icon className="w-10 h-10" />
                                </div>
                                <div className="text-6xl font-black text-gray-100 mb-4">{step.step}</div>
                                <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="section-padding bg-gray-50">
                <div className="container-custom">
                    <div className="text-center mb-20">
                        <h2 className="text-5xl md:text-6xl font-black mb-6">
                            Why choose <span className="gradient-text">us</span>
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            {
                                icon: Shield,
                                title: 'Expert Auditors',
                                description: 'Our team consists of certified blockchain security professionals with years of experience.',
                            },
                            {
                                icon: Lock,
                                title: 'Blockchain Verified',
                                description: 'All audit reports are stored as immutable blockchain assets for permanent verification.',
                            },
                            {
                                icon: Zap,
                                title: 'Fast Turnaround',
                                description: 'Get your audit results quickly without compromising on quality or thoroughness.',
                            },
                            {
                                icon: TrendingUp,
                                title: 'Transparent Pricing',
                                description: 'Know exactly what you pay upfront with our clear and competitive pricing model.',
                            },
                            {
                                icon: Clock,
                                title: '24/7 Support',
                                description: 'Our support team is always available to help you with any questions or concerns.',
                            },
                            {
                                icon: CheckCircle2,
                                title: 'Comprehensive Reports',
                                description: 'Detailed findings with severity ratings, proof of concept, and remediation guidance.',
                            },
                        ].map((feature, index) => (
                            <div key={index} className="group p-8 rounded-3xl border-2 border-gray-100 hover:border-orange-500 transition-all duration-300 bg-white hover-lift">
                                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gray-900 text-white mb-6 group-hover:bg-orange-500 transition-colors duration-300">
                                    <feature.icon className="w-7 h-7" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="section-padding">
                <div className="container-custom">
                    <div className="relative overflow-hidden rounded-[3rem] bg-gradient-primary p-16 text-center">
                        {/* Decorative circles */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
                        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full translate-y-48 -translate-x-48"></div>

                        <div className="relative z-10">
                            <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
                                Ready to secure your smart contract?
                            </h2>
                            <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                                Join hundreds of projects that trust us with their security audits
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                <Link to="/submit">
                                    <button className="btn-secondary">
                                        <span className="flex items-center gap-2">
                                            Start Your Audit
                                            <ArrowRight className="w-5 h-5" />
                                        </span>
                                    </button>
                                </Link>
                                <button className="px-8 py-4 border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-orange-600 transition-all duration-300">
                                    Contact Sales
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
