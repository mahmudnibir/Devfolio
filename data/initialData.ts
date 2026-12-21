

import { PortfolioData } from '../types';
import { slugify } from '../utils/slugify';
import projEcommerceImg from '../src/assets/images/proj_ecommerce_pixel_1797852883936.jpg';
import projChatImg from '../src/assets/images/proj_chat_pixel_1797852884551.jpg';
import projDatavizImg from '../src/assets/images/proj_dataviz_pixel_1797852885033.jpg';
import projCloudImg from '../src/assets/images/proj_cloud_pixel_1797852885262.jpg';
import blogReactImg from '../src/assets/images/blog_react_pixel_1797852884186.jpg';
import blogTypescriptImg from '../src/assets/images/blog_typescript_pixel_1797852885102.jpg';

const blogPostsRaw = [
  {
    title: 'Demystifying React Hooks: A Deep Dive',
    summary: 'Explore the power and flexibility of React Hooks, from useState to creating your own custom hooks for cleaner, more reusable logic.',
    content: `### Understanding the Core Hooks

- **useState**: The most fundamental hook, allowing you to add state to functional components.
- **useEffect**: Lets you perform side effects in your components, such as data fetching or subscriptions.
- **useContext**: Provides a way to pass data through the component tree without having to pass props down manually at every level.

### Building Custom Hooks

One of the most powerful features of Hooks is the ability to create your own. This allows you to extract component logic into reusable functions.

\`\`\`javascript
function useWindowSize() {
  const [size, setSize] = useState([window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const handleResize = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return size;
}
\`\`\`
`,
    tags: ['React', 'JavaScript', 'Frontend'],
    imageUrl: blogReactImg,
    publishedDate: 'October 26, 2023',
  },
  {
    title: 'The Art of Type-Safe Code with TypeScript',
    summary: 'Learn how adopting TypeScript can drastically improve your code quality, reduce bugs, and enhance team collaboration in large-scale projects.',
    content: `TypeScript, a superset of JavaScript, brings static typing to the language. This simple addition has profound effects on large-scale applications.

*   **Catch Errors Early**: Find type-related errors at compile time, not in production.
*   **Improved Readability**: Types serve as documentation, making code easier to understand.
*   **Better Tooling**: Enjoy superior autocompletion, refactoring, and navigation in your editor.`,
    tags: ['TypeScript', 'Best Practices'],
    imageUrl: blogTypescriptImg,
    publishedDate: 'September 15, 2023',
  },
  {
    title: 'Serverless Architectures on AWS: A Practical Guide',
    summary: 'A step-by-step guide to building and deploying a scalable, cost-effective serverless application using AWS Lambda, API Gateway, and DynamoDB.',
    content: `Serverless computing allows you to build and run applications and services without thinking about servers. AWS Lambda is a cornerstone of this paradigm.

**Key Components:**
1.  **API Gateway**: Creates a RESTful API endpoint that triggers your Lambda function.
2.  **AWS Lambda**: Executes your code in response to triggers. You only pay for the compute time you consume.
3.  **DynamoDB**: A fully managed NoSQL database for storing your application data.

This architecture is highly scalable, resilient, and cost-effective for many use cases.`,
    tags: ['AWS', 'Serverless', 'Cloud'],
    imageUrl: projCloudImg,
    publishedDate: 'August 02, 2023',
  },
];

export const seedData: PortfolioData = {
  projects: [
     {
      id: 'proj-1',
      slug: 'e-commerce-platform',
      title: 'E-Commerce Platform',
      description: 'A full-featured e-commerce site with product listings, a shopping cart, and a secure checkout process, built with a modern MERN stack.',
      tags: ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe'],
      imageUrl: projEcommerceImg,
      liveUrl: '#',
      repoUrl: '#',
      iframeUrl: 'https://react-shopping-cart-seven-lovat.vercel.app/',
      displayType: 'live-preview',
      caseStudy: {
        problem: "Independent online retailers needed a cost-effective, scalable, and easy-to-manage platform to sell their products without relying on large marketplaces that charge high fees.",
        process: "The development process followed an agile methodology. We started with user stories and wireframes, followed by a component-based design in React. The backend was built as a RESTful API using Node.js and Express, connected to a flexible MongoDB database. Stripe was integrated for its robust and secure payment processing capabilities.",
        challenges: "One of the main challenges was designing a database schema that could handle diverse product variations (like size and color) without sacrificing performance. Another challenge was ensuring the checkout process was both highly secure (PCI compliant) and user-friendly to minimize cart abandonment.",
        solution: "The final product is a multi-tenant e-commerce platform that allows sellers to sign up and create their own storefront. Key features include a seller dashboard for inventory management, a customer-facing site with real-time product search, and a secure, seamless checkout flow. The MERN stack provided the flexibility and performance needed to meet the project's goals."
      }
    },
    {
      id: 'proj-2',
      slug: 'ai-chat-application',
      title: 'AI Chat Application',
      description: 'A real-time chat application powered by AI, allowing users to have natural conversations with an AI assistant.',
      tags: ['Next.js', 'TypeScript', 'AI API', 'Tailwind CSS'],
      imageUrl: projChatImg,
      repoUrl: '#',
      displayType: 'image',
    },
    {
      id: 'proj-3',
      slug: 'data-visualization-dashboard',
      title: 'Data Visualization Dashboard',
      description: 'An interactive dashboard for visualizing complex datasets using D3.js and React, featuring various chart types and filtering options.',
      tags: ['React', 'D3.js', 'Python', 'Flask'],
      imageUrl: projDatavizImg,
      liveUrl: '#',
      repoUrl: '#',
      displayType: 'live-demo',
    },
    {
      id: 'proj-4',
      slug: 'cloud-file-storage',
      title: 'Cloud File Storage Service',
      description: 'A serverless file storage application using AWS S3 and Lambda for secure and scalable file uploads and management.',
      tags: ['AWS S3', 'Lambda', 'React'],
      imageUrl: projCloudImg,
      repoUrl: '#',
      displayType: 'image',
    },
  ],
  experiences: [
     {
      id: 'exp-1',
      role: 'Senior Frontend Engineer',
      company: 'Tech Solutions Inc.',
      period: '2021 - Present',
      description: 'Leading the development of a new client-facing analytics dashboard.',
      tasks: [
        'Architected and implemented a scalable component library in React and TypeScript.',
        'Mentored junior developers and conducted code reviews to maintain code quality.',
        'Collaborated with UX/UI designers to translate wireframes into high-fidelity prototypes.',
        'Improved application performance by 30% through code splitting and optimization.',
      ],
    },
    {
      id: 'exp-2',
      role: 'Software Engineer',
      company: 'Innovate Co.',
      period: '2018 - 2021',
      description: 'Developed and maintained features for a large-scale SaaS application.',
      tasks: [
        'Built RESTful APIs with Node.js and Express to support new frontend features.',
        'Managed cloud infrastructure on AWS, utilizing services like EC2 and S3.',
        'Wrote unit and integration tests to ensure application reliability.',
        'Participated in an agile development process, contributing to sprint planning and retrospectives.',
      ],
    },
    {
      id: 'exp-3',
      role: 'Junior Web Developer',
      company: 'Digital Creations',
      period: '2016 - 2018',
      description: 'Assisted in building responsive websites and web applications for various clients.',
      tasks: [
        'Translated mockups from Photoshop and Sketch into responsive HTML and CSS.',
        'Developed interactive UI components using jQuery and later, vanilla JavaScript.',
        'Gained foundational knowledge of version control with Git and backend development with PHP.',
      ],
    },
  ],
  skills: [
    { 
      id: 'skill-html',
      name: 'HTML', 
      iconSource: 'HTML',
      description: 'The standard markup language for creating web pages and web applications.',
      details: [
        'Writing semantic and accessible HTML5.',
        'Structuring complex layouts and forms.',
        'Understanding of the DOM and its manipulation.',
      ]
    },
    { 
      id: 'skill-css',
      name: 'CSS', 
      iconSource: 'CSS',
      description: 'A stylesheet language used for describing the presentation of a document written in HTML.',
      details: [
        'Crafting responsive designs with Flexbox and Grid.',
        'Advanced selectors and pseudo-classes.',
        'Experience with pre-processors like SASS.',
        'CSS-in-JS and component styling.',
      ]
    },
    { 
      id: 'skill-js',
      name: 'JavaScript', 
      iconSource: 'JavaScript',
      description: 'The core programming language of the web, enabling interactive and dynamic content.',
      details: [
        'Proficient in modern ES6+ syntax and features.',
        'Asynchronous programming with async/await and Promises.',
        'DOM manipulation and event handling.',
        'Object-oriented and functional programming paradigms.',
      ]
    },
    { 
      id: 'skill-1',
      name: 'React', 
      iconSource: 'React',
      description: 'A JavaScript library for building user interfaces, which I use to create dynamic, fast, and scalable web applications.',
      details: [
        'Component-based architecture for reusable and maintainable UI.',
        'State management with Hooks (useState, useEffect, useContext, etc.).',
        'Advanced routing with React Router.',
        'Performance optimization using memoization and code-splitting.'
      ]
    },
    { 
      id: 'skill-2',
      name: 'TypeScript', 
      iconSource: 'TypeScript',
      description: 'A strongly typed superset of JavaScript that enhances code quality and developer productivity.',
      details: [
        'Utilizing static types to catch errors during development.',
        'Creating complex types, interfaces, and generics for robust data structures.',
        'Integrating with React to build type-safe components.',
        'Improving team collaboration with self-documenting code.'
      ]
    },
    { 
      id: 'skill-3',
      name: 'Node.js', 
      iconSource: 'Node.js',
      description: 'A JavaScript runtime for building fast and scalable server-side applications.',
      details: [
        'Building RESTful APIs and microservices with Express.js.',
        'Asynchronous programming with Promises and async/await.',
        'Interacting with databases like MongoDB and PostgreSQL.',
        'Creating real-time applications using WebSockets.'
      ]
    },
     { 
      id: 'skill-4',
      name: 'Tailwind CSS', 
      iconSource: 'Tailwind CSS',
      description: 'A utility-first CSS framework for rapidly building custom user interfaces.',
      details: [
        'Rapid prototyping and development without leaving the HTML.',
        'Creating responsive designs with intuitive utility classes.',
        'Customizing the framework with a `tailwind.config.js` file.',
        'Optimizing for production by purging unused styles.'
      ]
    },
    { 
      id: 'skill-5',
      name: 'Python', 
      iconSource: 'Python',
      description: 'A versatile programming language used for web development, data analysis, and automation.',
      details: [
        'Building web backends with frameworks like Flask and Django.',
        'Writing scripts for data processing and task automation.',
        'Working with libraries like Pandas and NumPy for data analysis.',
        'Developing serverless functions for cloud infrastructure.'
      ]
    },
    { 
      id: 'skill-6',
      name: 'AWS', 
      iconSource: 'AWS',
      description: 'Amazon Web Services provides a comprehensive suite of cloud computing services.',
      details: [
        'Deploying applications on EC2 and managing containers with ECS.',
        'Utilizing S3 for scalable object storage.',
        'Building serverless architectures with Lambda and API Gateway.',
        'Managing databases with RDS and DynamoDB.'
      ]
    },
    { 
      id: 'skill-7',
      name: 'Docker', 
      iconSource: 'Docker',
      description: 'A platform for developing, shipping, and running applications in containers.',
      details: [
        'Containerizing applications for consistent development and production environments.',
        'Writing Dockerfiles to define application images.',
        'Orchestrating multi-container applications with Docker Compose.',
        'Improving CI/CD pipelines with containerized builds.'
      ]
    },
    { 
      id: 'skill-git',
      name: 'Git', 
      iconSource: 'Git',
      description: 'A distributed version control system for tracking changes in source code during software development.',
      details: [
        'Managing complex branching and merging workflows.',
        'Collaborating with teams using platforms like GitHub and GitLab.',
        'Interactive rebasing for a clean project history.',
        'Resolving merge conflicts and using git bisect to find bugs.',
      ]
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      quote: "Nibir is a phenomenal engineer. Their ability to tackle complex problems with elegant solutions is second to none. A true asset to any team.",
      author: "Jane Smith",
      title: "Lead Engineer at Tech Solutions Inc."
    },
    {
      id: 'test-2',
      quote: "Working with Nibir was a fantastic experience. Their attention to detail and commitment to quality are truly impressive. They always go the extra mile.",
      author: "John Davis",
      title: "Product Manager at Innovate Co."
    },
    {
      id: 'test-3',
      quote: "I was consistently impressed by Nibir's passion for learning and their ability to quickly master new technologies. A dedicated and resourceful developer.",
      author: "Emily White",
      title: "Senior Developer at Digital Creations"
    },
  ],
  blogPosts: blogPostsRaw.map((post, index) => ({
    ...post,
    id: `blog-${index + 1}`,
    slug: slugify(post.title),
  })),
  content: {
    hero: {
      greeting: "Hi, my name is",
      name: "Nibir Mahmud.",
      title: "I build things for the web.",
      subtitle: "I'm a software engineer specializing in building (and occasionally designing) exceptional digital experiences. Currently, I'm focused on building accessible, human-centered products and exploring the world of AI."
    },
    about: {
      p1: "Hello! I'm Nibir, a software engineer with a passion for creating dynamic and intuitive web applications. My journey into tech started with a simple \"Hello World\" and has since grown into a full-fledged career focused on continuous learning and building impactful solutions.",
      p2: "I thrive on turning complex problems into simple, beautiful, and intuitive designs. I love the challenge of building scalable architecture, optimizing performance, and ensuring a seamless user experience.",
      story: "Beyond the screen, one of my most memorable experiences was spending a month hiking the Appalachian Trail. It taught me the importance of perseverance and breaking down monumental tasks into manageable steps. This mindset of patience and persistence is something I bring to every project I work on.",
      profileImageUrl: "https://avatars.githubusercontent.com/u/172995143?v=4"
    },
    contact: {
      email: "hello@nibir.dev",
      github: "https://github.com/nibir-mahmud",
      linkedin: "https://linkedin.com/in/nibir-mahmud",
      fiverr: "https://fiverr.com/codepythonics"
    }
  },
  visitorData: {
    count: 0,
    locations: []
  },
  // FIX: Add sample data for the new 'uses' feature.
  usesItems: [
    {
      id: 'use-hw-1',
      name: 'MacBook Pro 16" (M1 Max)',
      description: 'My primary work machine. The performance is incredible for development and the screen is beautiful.',
      category: 'Hardware',
    },
    {
      id: 'use-hw-2',
      name: 'Dell UltraSharp U2721DE Monitor',
      description: 'A 27-inch 4K monitor that serves as my main display. Great colors and USB-C connectivity.',
      category: 'Hardware',
    },
    {
      id: 'use-dt-1',
      name: 'Visual Studio Code',
      description: "My code editor of choice. It's fast, extensible, and has a fantastic ecosystem of extensions.",
      category: 'Developer Tools',
    },
    {
      id: 'use-dt-2',
      name: 'iTerm2 with Oh My Zsh',
      description: 'For my terminal needs. iTerm2 is highly customizable and Zsh with plugins makes me more productive.',
      category: 'Developer Tools',
    },
    {
      id: 'use-sw-1',
      name: 'Figma',
      description: 'My go-to tool for UI/UX design, wireframing, and prototyping.',
      category: 'Software',
    },
    {
      id: 'use-pd-1',
      name: 'Notion',
      description: 'I use it for everything: project management, note-taking, and personal organization.',
      category: 'Productivity',
    },
  ],
};