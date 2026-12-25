// All résumé content that appears in more than one place. Edit here.
const SKILLS = [
  ['AI and machine learning', 'Supervised & Unsupervised Learning, Regression, Demand Forecasting, Model Evaluation'],
  ['ML libraries', 'NumPy, Pandas, Scikit-learn, OpenCV, Jupyter Notebook'],
  ['Languages', 'Python, JavaScript, SQL, Java'],
  ['Web and APIs', 'HTML, CSS, React.js, Node.js, Express.js, FastAPI'],
  ['Databases and tools', 'MySQL, MongoDB, Git, GitHub, VS Code'],
  ['Currently learning', 'Generative AI'],
];

const JOURNEY = [
  { y: '2024', t: 'Engineering begins', o: 'S.N.D. College of Engineering & Research Center', d: 'Started a B.E. in Information Technology under Savitribai Phule Pune University in August.' },
  { y: '2026', t: 'First internship', o: 'ApexPlanet Software Pvt. Ltd., April to June', d: 'Web development intern. Built a login page and learned how professional web teams work.' },
  { y: 'Now', t: 'Building with AI', o: 'Third year, B.E. Information Technology', d: 'Working on machine learning projects such as AnnaSetu, and learning generative AI.' },
  { y: '2028', t: 'Graduation', o: 'Expected in May', d: 'The goal: a career as an AI / machine learning engineer, building practical AI applications.' },
];

const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const skillPage = (t, ...n) => `<h3>${t}</h3>` + n.map(i => `<h4>${SKILLS[i][0]}</h4>${li(SKILLS[i][1].split(', '))}`).join('');

// Each book is a cover followed by pages.
const BOOKS = {
  skills: { cls: '', title: 'Skills', sub: 'The toolbox', pages: [
    skillPage('Models', 0, 1),
    skillPage('Code', 2, 3),
    skillPage('Storage and tools', 4, 5),
    `<h3>Certificates</h3><h4>AI for Beginners</h4><p>HP LIFE (HP Foundation)</p><h4>CSS (Basic)</h4><p>HackerRank</p>`,
  ] },
  about: { cls: 'blue', title: 'Parag Sangle', sub: 'Aspiring AI / ML Engineer', pages: [
    `<h3>Hello</h3><p>I'm a third-year Information Technology engineering student who wants to become an AI / machine learning engineer.</p><br><p>My foundation is Python, supervised and unsupervised learning, NumPy, Pandas and Scikit-learn. I've also built for the web, in an internship and in full-stack projects.</p>`,
    `<h3>Education</h3><h4>B.E. Information Technology</h4><p>S.N.D. College of Engineering & Research Center, Maharashtra</p><p>Savitribai Phule Pune University, Aug 2024 to May 2028</p><h4>Coursework</h4><p>Python Programming, Data Structures & Algorithms, Probability & Statistics, OOP, DBMS, Advanced DBMS, Operating Systems, Computer Networks, Theory of Computation, Computer Graphics</p>`,
    `<h3>Experience</h3><h4>Web Development Intern</h4><p>ApexPlanet Software Pvt. Ltd., Apr to Jun 2026</p>${li(['Developed a login page as part of assigned web development tasks.', 'Gained practical exposure to professional web development workflows.'])}<h4>Smart India Hackathon</h4><p>Prepared AnnaSetu, an AI-based food demand prediction platform.</p>`,
  ] },
};

const RESUME = `<h2>Parag Sangle</h2><p class="c">Aspiring AI / ML Engineer | Python · Machine Learning · Generative AI</p><p class="c">Maharashtra, India | paragsangale7@gmail.com</p>
<h3>Professional summary</h3><p>Third-year Information Technology engineering student (SPPU) aspiring to become an AI / Machine Learning Engineer, with a foundation in Python, supervised and unsupervised learning, NumPy, Pandas and Scikit-learn. Hands-on web development experience from an internship and full-stack projects; currently learning Generative AI and eager to build practical AI applications.</p>
<h3>Education</h3><p><b>S.N.D. College of Engineering & Research Center, Maharashtra</b> (Aug 2024 – May 2028)</p><p>B.E. Information Technology, Savitribai Phule Pune University (SPPU), Third Year</p><p><b>Coursework:</b> Python Programming, Data Structures & Algorithms, Probability & Statistics, OOP, DBMS, Advanced DBMS, Operating Systems, Computer Networks, Theory of Computation, Computer Graphics</p>
<h3>Certifications</h3><p><b>AI for Beginners</b>, HP LIFE (HP Foundation)</p><p><b>CSS (Basic)</b>, HackerRank</p>
<h3>Technical skills</h3>${SKILLS.map(s => `<p><b>${s[0]}:</b> ${s[1]}</p>`).join('')}
<h3>Experience</h3><p><b>Web Development Intern, ApexPlanet Software Pvt. Ltd.</b> (Apr 2026 – Jun 2026)</p>${li(['Developed a login page as part of assigned web development tasks.', 'Gained practical exposure to professional web development workflows.'])}
<h3>Projects</h3><p><b>AnnaSetu – AI-Powered Food Waste Reduction & Redistribution Platform</b></p>${li(['Built a meal-demand forecasting model for institutional kitchens from attendance, menu, holiday and past data.', 'Trained and evaluated the model (MAE 22.81, RMSE 32.87, R² 0.9866) and served it via a FastAPI prediction API.', 'Integrated predictions into a React + Node.js/Express app with MongoDB to flag surplus food for redistribution.'])}
<p><b>Digital Face Attendance System</b></p>${li(['Computer vision project in Python and OpenCV to mark attendance using face recognition.'])}<p><b>Chat with PDF Application</b></p>${li(['Web app to ask questions about an uploaded PDF, built with React, Node.js/Express and Python PDF processing.'])}
<h3>Achievements</h3>${li(['<b>Smart India Hackathon (SIH)</b>: prepared AnnaSetu, an AI-based food demand prediction platform.'])}`;

// Typed out on the monitor.
const CODE = [
  'engineer = {',
  '    "name": "Parag Sangle",',
  '    "role": "Aspiring AI / ML Engineer",',
  '    "stack": ["Python", "Scikit-learn", "FastAPI", "React"],',
  '    "annasetu": {',
  '        "task": "meal-demand forecasting",',
  '        "r2": 0.9866,',
  '        "mae": 22.81,',
  '    },',
  '    "learning": "Generative AI",',
  '}',
  '',
  'build(engineer)',
];
