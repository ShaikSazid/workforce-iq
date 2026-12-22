export const organizationEmployeeCounts: Record<string, number> = {
    "nexora-technologies": 600,
    "vertex-global-solutions": 400
};

interface DepartmentConfig {
    percentage: number;
    jobTitles: readonly string[];
}

export const departmentConfig: Record<string, DepartmentConfig> = {
    ENG: {
        percentage: 30,
        jobTitles: [
            "Software Engineer",
            "Frontend Developer",
            "Backend Developer",
            "Full Stack Developer",
            "Senior Software Engineer",
            "Java Developer",
            "Node.js Developer",
            "DevOps Engineer"
        ]
    },

    AI: {
        percentage: 15,
        jobTitles: [
            "AI Engineer",
            "Machine Learning Engineer",
            "Generative AI Engineer",
            "NLP Engineer",
            "AI Research Engineer",
            "LLM Engineer"
        ]
    },

    DS: {
        percentage: 10,
        jobTitles: [
            "Data Scientist",
            "Data Analyst",
            "Data Engineer",
            "Business Intelligence Analyst",
            "Analytics Engineer"
        ]
    },

    HR: {
        percentage: 5,
        jobTitles: [
            "HR Executive",
            "HR Business Partner",
            "Talent Acquisition Specialist",
            "Recruitment Specialist",
            "HR Analyst"
        ]
    },

    FIN: {
        percentage: 5,
        jobTitles: [
            "Financial Analyst",
            "Accountant",
            "Payroll Specialist",
            "Finance Executive"
        ]
    },

    MKT: {
        percentage: 5,
        jobTitles: [
            "Marketing Executive",
            "Digital Marketing Specialist",
            "Content Strategist",
            "SEO Specialist"
        ]
    },

    SALES: {
        percentage: 10,
        jobTitles: [
            "Sales Executive",
            "Business Development Executive",
            "Account Executive",
            "Sales Analyst"
        ]
    },

    OPS: {
        percentage: 8,
        jobTitles: [
            "Operations Executive",
            "Business Analyst",
            "Operations Analyst",
            "Process Specialist"
        ]
    },

    IT: {
        percentage: 7,
        jobTitles: [
            "System Administrator",
            "Cloud Engineer",
            "Network Engineer",
            "IT Support Engineer",
            "Security Engineer"
        ]
    },

    QA: {
        percentage: 5,
        jobTitles: [
            "QA Engineer",
            "Automation Test Engineer",
            "Performance Test Engineer",
            "Software Development Engineer in Test"
        ]
    }
};