export const MONOLOGUE = `I’m Gustavo Truan, a full-stack software engineer with 2 years of experience.

I worked in product at RUUF, a YC-backed startup that focuses on residential solar panel installations.

At RUUF, I owned the home solar financing integration with a third-party credit company.

I kept it running in production.

I improved eligibility checks, payment calculations, and contract generation.

I led the rollout of the installation workflow for EV chargers.

I built tools to cut manual work.

I integrated AI agents in daily operations and worked on the infrastructure behind them.

I studied software engineering at PUC Chile.

I minored in data science and analytics.

As a teaching assistant, I coordinated assessments for an introductory programming course with more than twelve hundred students.

I was the product owner for five student software teams.

I also helped teach Calculus three, a vector calculus course for engineering students.

As an undergraduate researcher, I explored tangible ways to teach programming.

I also worked on automating tasks on an artificial intelligence lab's computing cluster.

I led the technical development of Capacitur, a virtual reality training project.

We reached the finals of an engineering innovation contest in 2023.

I represented more than six hundred software engineering students on the Engineering Academic Council.

I like owning projects from the first conversation onwards.`;

export const SENTENCES = MONOLOGUE.split(/\n+|(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .map((sentence) => sentence.split(/\s+/));
