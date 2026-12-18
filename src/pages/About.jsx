import usePageTitle from "../hooks/usePageTitle";

function About() {
    usePageTitle("About us");
    
    return (
        <main>
            <section className="section hero about-hero">
                <img className="hero-image" src="/about.jpg" alt="Students eating together" />

                <div className="about-copy">
                    <h1 className="hero-title">About us</h1>
                    <p className="about-text">
                        We know that making friends on campus can seem intimidating, and that's why we're here to help. dinrs helps students like you meet the people on campus who share your tastes and enjoy eating where you eat. Together, with a shared love for food, we hope that we can make the college transition a little easier and yummier. All you have to do to get started is create a profile, pick your dining locations and favorite foods, and connect with someone who shares your tastes!
                    </p>
                </div>
            </section>
        </main>
    );
}

export default About;