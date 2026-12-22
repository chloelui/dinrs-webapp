import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

const TIPS = [
    {
        title: "Meet in public places",
        text: "Stick to busy dining halls and campus eateries for your first meetups, and go during the day when you can.",
    },
    {
        title: "Tell a friend",
        text: "Let someone you trust know who you're meeting, where, and when you expect to be back.",
    },
    {
        title: "You're in control",
        text: "You only become connected when both of you agree. Decline a request, or remove a connection, whenever you want.",
    },
    {
        title: "Keep personal details private",
        text: "Hold off on sharing your residence details, class schedule, or phone number. Anything on your profile or posts can be seen by other people on dinrs.",
    },
    {
        title: "Trust your instincts",
        text: "If a conversation of meetup feels off, you can say no, leave, or stop replying. Don't feel like you ever owe anyone an explanation.",
    },
    {
        title: "Protect your account",
        text: "Use a strong password you don't use anywhere else, and log out when you're on a shared computer.",
    },
];

function Safety() {
    usePageTitle("Safety");

    return (
        <main>
            <section className="section">
                <h1 className="hero-title safety-title">Safety</h1>
                <p className="about-text">
                    dinrs is built around something simple: sharing a meal with someone new. A good meal starts with feeling comfortabl, so we want you to feel confident every tme you meet a fellow student.
                    Everyone on dinrs is part of your campus community, but it's still smart to look out for yourself the way you would with anyone you've just met. The tips below cover the habits that make 
                    first meetups easier, from choosing where to meet to deciding what to share. They're not rules you have to memorize, just small choices that help each meal stay fun, friendly, and low-stress.
                </p>
            </section>

            <section className="how-it-works">
                <div className="section">
                    <h2 className="section-title">Tips for meeting up</h2>
                    <div className="safety-grid">
                        {TIPS.map((tip) => (
                            <div key={tip.title} className="safety-card">
                                <h3 className="safety-card-title">{tip.title}</h3>
                                <p className="safety-card-text">{tip.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="safety-help">
                    <div className="safety-help-text">
                        <h2 className="safety-help-title">Something doesn't feel right?</h2>
                        <p>
                            If someone makes you uncomfortable, or you see a profile or post that breaks the rules, tell us what happened and who was involved.
                        </p>
                        <p className="safety-emergency">
                            In an emergency, call 911 or the campus safety office right away. We can't respond to emergencies.
                        </p>
                    </div>
                    <Link to="/contact" className="btn-primary">Contact us</Link>
                </div>
            </section>
        </main>
    );
}

export default Safety;