/* ──────────────────────────────────────────────────────────────────────────────
   The Global AI Transit Network — script.js
   Interactive SVG transit map of AI history
   ────────────────────────────────────────────────────────────────────────────── */

const lineMeta = {
  symbolic: { label: "Symbolic & Search AI", color: "#cf2f2f", icon: "✧", kind: "technical" },
  neural:   { label: "Neural Networks",      color: "#1f67c7", icon: "◌", kind: "technical" },
  ml:       { label: "Machine Learning",     color: "#2ea95f", icon: "▥", kind: "technical" },
  vision:   { label: "Computer Vision",      color: "#e6b11d", icon: "◎", kind: "technical" },
  nlp:      { label: "Natural Language Processing", color: "#9148c7", icon: "▣", kind: "technical" },
  human:    { label: "Human Behavior & Society",    color: "#ef7d1a", icon: "●", kind: "human" },
  genai:    { label: "Generative AI",        color: "#e83e8c", icon: "◆", kind: "modern" },
  transfer: { label: "Transfer Station",     color: "#111827", icon: "◇", kind: "transfer" },
  ghost:    { label: "Discontinued path",    color: "#d8b2b2", icon: "×", kind: "ghost" }
};

// ── Route paths ──────────────────────────────────────────────────────────────
// Pre-transformer: horizontal at y, then cubic curve into convergence (x≈1220)
// Post-transformer: diverge from hub (x≈1380) back to terminal y, then H to 1840

const routes = [
  // Pre-transformer
  { id: "symbolic", line: "symbolic", y: 150, labelLines: ["Symbolic", "& Search AI"],
    d: "M300 150 H1070 C1145 150 1175 403 1220 403" },
  { id: "neural",   line: "neural",   y: 280, labelLines: ["Neural", "Networks"],
    d: "M300 280 H1090 C1155 280 1178 422 1220 422" },
  { id: "ml",       line: "ml",       y: 410, labelLines: ["Machine", "Learning"],
    d: "M300 410 H1070 C1145 410 1175 441 1220 441" },
  { id: "vision",   line: "vision",   y: 540, labelLines: ["Computer", "Vision"],
    d: "M300 540 H1070 C1145 540 1175 460 1220 460" },
  { id: "nlp",      line: "nlp",      y: 670, labelLines: ["Natural Language", "Processing"],
    d: "M300 670 H1090 C1155 670 1178 479 1220 479" },
  { id: "human",    line: "human",    y: 820, labelLines: ["Human Behavior", "& Society"], dashed: true,
    d: "M300 820 H1100 C1162 820 1185 498 1220 498" },

  // Post-transformer — diverge from hub to terminal y
  { id: "genai",           line: "genai",  hideLabel: true,
    d: "M1380 403 C1520 403 1510 150 1690 150 H1840" },
  { id: "gpt4route",       line: "neural", hideLabel: true,
    d: "M1380 422 C1520 422 1510 280 1690 280 H1840" },
  { id: "multimodalroute", line: "ml",     hideLabel: true,
    d: "M1380 441 C1520 441 1510 410 1690 410 H1840" },
  { id: "agentsroute",     line: "vision", hideLabel: true,
    d: "M1380 460 C1520 460 1510 540 1690 540 H1840" },
  { id: "llmroute",        line: "nlp",    hideLabel: true,
    d: "M1380 479 C1520 479 1510 670 1690 670 H1840" },
  { id: "humanfuture",     line: "human",  hideLabel: true, dashed: true,
    d: "M1380 498 C1520 498 1510 790 1690 790 H1840" },
  { id: "humaneverywhere", line: "human",  hideLabel: true, dashed: true,
    d: "M1380 516 C1520 516 1510 880 1690 880 H1840" }
];

// Ghost routes branch from the symbolic line to mark the AI winter
const ghostRoutes = [
  { id: "symbolic-winter",   d: "M870 150 C895 175 915 208 945 242" },
  { id: "symbolic-terminal", d: "M945 242 C975 252 1000 260 1020 264" }
];

const eraLabels = [
  { text: "1950s–1960s", sub: "Foundations",       x: 422,  w: 258 },
  { text: "1970s–1980s", sub: "Early Exploration",  x: 680,  w: 270 },
  { text: "1990s–2000s", sub: "Statistical Shift",  x: 950,  w: 265 },
  { text: "2010s",       sub: "Deep Learning",      x: 1148, w: 196 },
  { text: "2020s+",      sub: "Mainstream AI",      x: 1616, w: 440 }
];

// ── Station data ─────────────────────────────────────────────────────────────
const stations = [

  // ═══════════════════ HUMAN BEHAVIOR LINE (y=820) ═══════════════════════════
  { id:"turing", name:"Turing Test", year:"1950", x:300, y:820, line:"human",
    size:"minor", label:"top", labelLines:["Turing","Test"],
    summary:"Alan Turing proposed the imitation game as a way to evaluate whether a machine could exhibit behavior indistinguishable from a human in conversation.",
    impact:"It shaped how people imagined machine intelligence long before everyday AI tools existed.",
    human:"The first widely known test for AI was about whether a machine could pass as human.",
    paper:"Turing, Computing Machinery and Intelligence (Mind, 1950)",
    link:"https://academic.oup.com/mind/article/LIX/236/433/986238",
    related:["logic-theorist","eliza","chatgpt"] },

  { id:"computers-workplace", name:"Computers Enter Work", year:"1980s", x:432, y:820, line:"human",
    size:"minor", label:"bottom", labelLines:["Computers","Enter Work"],
    summary:"Personal computers moved from specialized environments into offices, changing how people wrote, calculated, stored, and retrieved work.",
    impact:"Digital work habits became normal before AI assistants became common.",
    human:"Before people had AI coworkers, they first had computer-centered workflows.",
    paper:"History of personal computers",
    link:"https://en.wikipedia.org/wiki/History_of_personal_computers",
    related:["web-habit","email","ai-background"] },

  { id:"web-habit", name:"The Web Becomes Habit", year:"1990s", x:572, y:820, line:"human",
    size:"major", label:"top", labelLines:["The Web","Becomes Habit"],
    summary:"The web and search engines changed how people found information and built trust in digital retrieval.",
    impact:"Search became an everyday cognitive tool before generative AI became a writing and reasoning assistant.",
    human:"People got used to asking systems where to look before they got used to asking systems what to think.",
    paper:"History of web search engines",
    link:"https://en.wikipedia.org/wiki/Web_search_engine",
    related:["email","second-brain","ai-background"] },

  { id:"email", name:"Email Takes Over", year:"1990s–2000s", x:695, y:820, line:"human",
    size:"minor", label:"bottom", labelLines:["Email","Takes Over"],
    summary:"Email became a default layer of workplace coordination and information overload.",
    impact:"It changed expectations around responsiveness, documentation, and digital collaboration.",
    human:"Digital work became a stream people had to manage.",
    paper:"Email history",
    link:"https://en.wikipedia.org/wiki/Email",
    related:["computers-workplace","web-habit","ai-coworker"] },

  { id:"second-brain", name:"Search Becomes Second Brain", year:"2000s", x:820, y:820, line:"human",
    size:"major", label:"top", labelLines:["Search Becomes","Second Brain"],
    summary:"As search became routine, people increasingly relied on digital systems to locate facts, instructions, and memory cues.",
    impact:"That habit made AI assistance feel less like a rupture and more like another step in delegated cognition.",
    human:"Search trained people to outsource recall before AI trained people to outsource drafting and reasoning.",
    paper:"Search engine history",
    link:"https://en.wikipedia.org/wiki/Web_search_engine",
    related:["web-habit","phones-memory","chatgpt"] },

  { id:"phones-memory", name:"Phones Become Memory", year:"2007", x:922, y:820, line:"human",
    size:"major", label:"bottom", labelLines:["Phones Become","Memory"],
    summary:"Smartphones made always-available computing and search part of everyday life.",
    impact:"They changed expectations for instant answers, notifications, navigation, and personal digital assistance.",
    human:"People stopped needing to remember certain things because the device was always nearby.",
    paper:"Smartphone history",
    link:"https://en.wikipedia.org/wiki/Smartphone",
    related:["second-brain","algo-feed","ai-background"] },

  { id:"algo-feed", name:"The Algorithmic Feed", year:"2010s", x:985, y:820, line:"human",
    size:"major", label:"top", labelLines:["The Algorithmic","Feed"],
    summary:"Algorithmic feeds, autoplay, and recommendation engines restructured how people encountered information, entertainment, and news. Systems decided what appeared next.",
    impact:"Before people asked AI for answers, recommendation algorithms were already shaping attention and normalizing machine-curated experience.",
    human:"People stopped choosing what to read, watch, or listen to next — and mostly stopped noticing.",
    paper:"Recommender system overview",
    link:"https://en.wikipedia.org/wiki/Recommender_system",
    related:["phones-memory","ai-background","chatgpt"] },

  { id:"ai-background", name:"AI Becomes Background", year:"2010s", x:1060, y:820, line:"human",
    size:"major", label:"bottom", labelLines:["AI Becomes","Background"],
    summary:"Recommendation systems, voice assistants, translation, image tagging, and predictive tools made AI less visible but more ordinary.",
    impact:"By the time generative AI arrived, many people were already living with machine prediction woven into daily routines.",
    human:"AI became normal before it became obvious.",
    paper:"Applications of artificial intelligence",
    link:"https://en.wikipedia.org/wiki/Applications_of_artificial_intelligence",
    related:["algo-feed","chatgpt","ai-coworker"] },

  // ═══════════════════ SYMBOLIC LINE (y=150) ═════════════════════════════════
  { id:"logic-theorist", name:"Logic Theorist", year:"1956", x:300, y:150, line:"symbolic",
    size:"major", label:"top",
    summary:"Logic Theorist, created by Allen Newell, Herbert Simon, and Cliff Shaw, was one of the first AI programs, designed to prove mathematical theorems using symbolic reasoning.",
    impact:"It helped launch symbolic AI: the idea that reasoning could be represented through symbols and rules.",
    human:"AI first appeared as a research claim about reasoning, not as an everyday tool.",
    paper:"Newell & Simon, The Logic Theory Machine (IRE Transactions, 1956)",
    link:"https://doi.org/10.1109/TIT.1956.1056797",
    related:["lisp","gps","expert-systems"] },

  { id:"lisp", name:"LISP", year:"1958", x:415, y:150, line:"symbolic",
    size:"major", label:"top",
    summary:"John McCarthy designed LISP in 1958, with the foundational paper published in 1960. It became one of the central programming languages for symbolic AI research.",
    impact:"LISP gave researchers a flexible language for representing symbols, lists, programs, and reasoning systems.",
    human:"A language shaped how early AI researchers thought about intelligence as symbolic manipulation.",
    paper:"McCarthy, Recursive Functions of Symbolic Expressions (CACM, 1960)",
    link:"https://doi.org/10.1145/367177.367199",
    related:["logic-theorist","gps","expert-systems"] },

  { id:"gps", name:"GPS", year:"1959", x:540, y:150, line:"symbolic",
    size:"minor", label:"top",
    summary:"The General Problem Solver was an early symbolic AI system intended to solve problems using means–ends analysis.",
    impact:"It represented the optimism of early AI: intelligence as general symbolic search.",
    human:"AI was imagined as a general problem solver before it became a daily assistant.",
    paper:"Newell, Shaw & Simon, Report on a General Problem-Solving Program (1959)",
    link:"https://doi.org/10.1016/S0019-9958(59)80003-2",
    related:["logic-theorist","lisp","shrdlu"] },

  { id:"eliza", name:"ELIZA", year:"1966", x:670, y:150, line:"symbolic",
    size:"major", label:"top",
    summary:"Joseph Weizenbaum's ELIZA simulated conversation through pattern matching, most famously through the DOCTOR script that mimicked a Rogerian therapist.",
    impact:"It exposed how readily people project understanding onto a machine interface.",
    human:"A simple text interface made people feel they were being understood.",
    paper:"Weizenbaum, ELIZA (CACM, 1966)",
    link:"https://dl.acm.org/doi/10.1145/365153.365168",
    related:["turing","chatgpt","nlp-eliza"] },

  { id:"shrdlu", name:"SHRDLU", year:"1970", x:790, y:150, line:"symbolic",
    size:"major", label:"top",
    summary:"Terry Winograd's SHRDLU used language to interact with a blocks world, combining parsing, reasoning, and action in a limited environment.",
    impact:"It showed the power and fragility of language understanding when the world is carefully constrained.",
    human:"AI looked impressive when the world was small enough for the system to understand.",
    paper:"Winograd, Understanding Natural Language (1972)",
    link:"https://hci.stanford.edu/winograd/shrdlu/",
    related:["eliza","lisp","expert-systems"] },

  { id:"expert-systems", name:"Expert Systems", year:"1970s–1980s", x:900, y:150, line:"symbolic",
    size:"major", label:"top",
    summary:"Expert systems encoded specialist knowledge as rules and became a major commercial face of AI in the 1980s. MYCIN (1976) and R1/XCON (1980) were notable examples.",
    impact:"Their brittleness and maintenance burden helped set up disappointment and the later AI winter.",
    human:"Organizations saw AI as expert advice in a box, then learned how hard expertise is to maintain.",
    paper:"Expert systems overview (Britannica)",
    link:"https://www.britannica.com/technology/expert-system",
    related:["dendral","ai-winter","logic-theorist"] },

  { id:"deep-blue", name:"Deep Blue", year:"1997", x:1010, y:150, line:"symbolic",
    size:"major", label:"top",
    summary:"IBM's Deep Blue defeated world chess champion Garry Kasparov in May 1997 using search, evaluation, and specialized hardware.",
    impact:"It became a public symbol of machine capability, even though it came from a different technical tradition than today's LLMs.",
    human:"AI became culturally visible as a system that could beat a world expert at a mental game.",
    paper:"Campbell et al., Deep Blue (Artificial Intelligence, 2002)",
    link:"https://doi.org/10.1016/S0004-3702(01)00129-1",
    related:["samuel","gpt4","chatgpt","alphago"] },

  // ═══════════════════ GHOST STATIONS ════════════════════════════════════════
  { id:"ai-winter", name:"AI Winter", year:"1987–1993", x:910, y:208, line:"ghost",
    size:"major", label:"right",
    summary:"The late-1980s AI winter followed overpromising, brittle expert systems, and the collapse of the Lisp machine market. Funding was cut and expectations deflated.",
    impact:"It is the ghost terminal of this map: a reminder that AI history includes retreats, funding cuts, and abandoned confidence.",
    human:"The work was real. The path was real. The world moved on.",
    paper:"AI winter (historical overview)",
    link:"https://en.wikipedia.org/wiki/AI_winter",
    related:["expert-systems","lisp","backprop"] },

  { id:"symbolic-terminal", name:"Symbolic Terminal", year:"end of line", x:1018, y:262, line:"ghost",
    size:"minor", label:"right",
    summary:"This marker represents symbolic AI's loss of dominance after the expert-systems era, not the disappearance of symbolic methods entirely.",
    impact:"Some symbolic ideas continued, but the center of gravity moved toward statistical learning, neural networks, and later transformers.",
    human:"A dead end on the map does not mean the work was useless. It means the main route changed.",
    paper:"AI winter (historical overview)",
    link:"https://en.wikipedia.org/wiki/AI_winter",
    related:["ai-winter","expert-systems"] },

  // ═══════════════════ NEURAL NETWORK LINE (y=280) ══════════════════════════
  { id:"perceptron", name:"Perceptron", year:"1958", x:300, y:280, line:"neural",
    size:"major", label:"top",
    summary:"Frank Rosenblatt's perceptron was an early trainable neural network model for pattern classification.",
    impact:"It introduced the idea that machines could learn from examples, even though single-layer limits were later emphasized by Minsky and Papert (1969).",
    human:"The public story around AI began to include learning, not only rule-following.",
    paper:"Rosenblatt, The Perceptron (Psychological Review, 1958)",
    link:"https://psycnet.apa.org/record/1959-09865-001",
    related:["adaline","backprop","alexnet"] },

  { id:"adaline", name:"ADALINE", year:"1960", x:415, y:280, line:"neural",
    size:"minor", label:"top",
    summary:"ADALINE (Adaptive Linear Neuron), developed by Bernard Widrow and Ted Hoff, used the Widrow–Hoff learning rule for error-driven weight adjustment.",
    impact:"It became an early example of practical adaptive learning and influenced later neural network training.",
    human:"Machine learning moved from theory toward devices that adjusted from feedback.",
    paper:"Widrow & Hoff, Adaptive Switching Circuits (1960)",
    link:"https://isl.stanford.edu/~widrow/papers/c1960adaptiveswitching.pdf",
    related:["perceptron","backprop"] },

  { id:"neocognitron", name:"Neocognitron", year:"1980", x:540, y:280, line:"neural",
    size:"minor", label:"top",
    summary:"Kunihiko Fukushima's neocognitron was an early hierarchical neural network for visual pattern recognition, using layers inspired by the visual cortex.",
    impact:"It established the layered visual processing architecture that later became central to convolutional neural networks.",
    human:"An idea about layered visual learning was proposed decades before deep CNNs made it mainstream.",
    paper:"Fukushima, Neocognitron (Biological Cybernetics, 1980)",
    link:"https://doi.org/10.1007/BF00344251",
    related:["lenet","alexnet","resnet"] },

  { id:"backprop", name:"Backpropagation", year:"1986", x:660, y:280, line:"neural",
    size:"pivotal", label:"top",
    summary:"Backpropagation efficiently trains multi-layer neural networks by propagating error gradients backward. The 1986 Nature paper by Rumelhart, Hinton, and Williams popularized the method, though earlier formulations existed (Werbos 1974, Linnainmaa 1970).",
    impact:"It made multi-layer neural networks trainable in practice and became foundational for all modern deep learning.",
    human:"A technical idea developed across decades later became part of the infrastructure behind everyday AI tools.",
    paper:"Rumelhart, Hinton & Williams, Learning representations by back-propagating errors (Nature, 1986)",
    link:"https://doi.org/10.1038/323533a0",
    related:["perceptron","lenet","transformer-station","alexnet"] },

  { id:"lenet", name:"LeNet-5", year:"1998", x:790, y:280, line:"neural",
    size:"major", label:"top",
    summary:"LeNet-5, developed by Yann LeCun and collaborators, demonstrated convolutional neural networks for handwritten digit recognition.",
    impact:"It gave neural networks a practical architecture for visual pattern recognition and influenced later deep network designs.",
    human:"AI became useful in narrow, invisible places before it became public and conversational.",
    paper:"LeCun et al., Gradient-Based Learning Applied to Document Recognition (IEEE, 1998)",
    link:"http://yann.lecun.com/exdb/publis/pdf/lecun-98.pdf",
    related:["neocognitron","alexnet","backprop"] },

  // ═══════════════════ MACHINE LEARNING LINE (y=410) ════════════════════════
  { id:"samuel", name:"Samuel's Checkers", year:"1959", x:300, y:410, line:"ml",
    size:"major", label:"top", labelLines:["Samuel's","Checkers"],
    summary:"Arthur Samuel's checkers program learned from experience and helped popularize the term machine learning.",
    impact:"It showed that programs could improve through play and feedback rather than only following fixed instructions.",
    human:"Games became one of the first public stages for machine learning.",
    paper:"Samuel, Some Studies in Machine Learning Using the Game of Checkers (IBM, 1959)",
    link:"https://doi.org/10.1147/rd.33.0210",
    related:["decision-trees","svm","alphago"] },

  { id:"dendral", name:"DENDRAL", year:"1965", x:430, y:410, line:"ml",
    size:"minor", label:"top",
    summary:"DENDRAL, developed at Stanford by Feigenbaum, Lederberg, and Buchanan, used expert knowledge to infer molecular structures from mass spectrometry data.",
    impact:"It foreshadowed the expert systems era and showed that narrow, domain-specific intelligence could be useful.",
    human:"Specialized AI became useful before general AI became realistic.",
    paper:"Lindsay et al., DENDRAL (McGraw-Hill, 1980)",
    link:"https://exhibits.stanford.edu/feigenbaum/browse/dendral-project",
    related:["expert-systems","decision-trees"] },

  { id:"decision-trees", name:"Decision Trees", year:"1980s", x:560, y:410, line:"ml",
    size:"minor", label:"bottom", labelLines:["Decision","Trees"],
    summary:"Decision tree algorithms — including CART (Breiman et al., 1984) and ID3 (Quinlan, 1986) — became a durable family of interpretable classification methods.",
    impact:"They gave machine learning a practical, explainable structure for classification and decision support.",
    human:"Not every useful AI method was mysterious. Some were powerful because people could understand the branches.",
    paper:"Quinlan, Induction of Decision Trees (Machine Learning, 1986)",
    link:"https://doi.org/10.1007/BF00116251",
    related:["random-forests","svm","samuel"] },

  { id:"svm", name:"SVM", year:"1995", x:700, y:410, line:"ml",
    size:"minor", label:"top",
    summary:"Support vector machines, formalized by Cortes and Vapnik, became an influential supervised learning method with strong mathematical foundations.",
    impact:"They represented the statistical machine learning era before deep learning dominated benchmarks.",
    human:"AI progress often looked like better classification long before it looked like conversation.",
    paper:"Cortes & Vapnik, Support-Vector Networks (Machine Learning, 1995)",
    link:"https://doi.org/10.1007/BF00994018",
    related:["decision-trees","random-forests","big-data"] },

  { id:"random-forests", name:"Random Forests", year:"2001", x:820, y:410, line:"ml",
    size:"minor", label:"top", labelLines:["Random","Forests"],
    summary:"Random forests, introduced by Leo Breiman, combine many decision trees to improve prediction and reduce overfitting.",
    impact:"They became a practical, reliable workhorse for tabular machine learning problems.",
    human:"Some of the most useful AI methods entered work quietly, inside prediction and decision systems.",
    paper:"Breiman, Random Forests (Machine Learning, 2001)",
    link:"https://doi.org/10.1023/A:1010933404324",
    related:["decision-trees","svm","big-data"] },

  { id:"big-data", name:"Big Data Era", year:"2000s", x:940, y:410, line:"ml",
    size:"major", label:"top",
    summary:"Larger datasets, cheaper storage, and stronger computation shifted machine learning toward scale and created conditions for the deep learning revolution.",
    impact:"The ingredients for modern deep learning were becoming available: data, compute, and better training methods.",
    human:"Data quietly became the raw material for systems people would later experience as intelligent.",
    paper:"Big data overview",
    link:"https://en.wikipedia.org/wiki/Big_data",
    related:["alexnet","word2vec","transformers"] },

  { id:"alphago", name:"AlphaGo", year:"2016", x:1020, y:410, line:"ml",
    size:"major", label:"bottom",
    summary:"DeepMind's AlphaGo defeated world Go champion Lee Sedol 4–1 in March 2016, combining deep neural networks with Monte Carlo tree search and reinforcement learning.",
    impact:"It demonstrated that AI could master a game long considered to require human intuition, attracting global public attention to deep learning.",
    human:"Millions watched a machine defeat a world champion in a game of intuition, making AI feel real and powerful.",
    paper:"Silver et al., Mastering the game of Go (Nature, 2016)",
    link:"https://doi.org/10.1038/nature16961",
    related:["samuel","deep-blue","big-data","resnet"] },

  // ═══════════════════ COMPUTER VISION LINE (y=540) ═════════════════════════
  { id:"vision-theory", name:"Marr's Vision Theory", year:"1970s", x:300, y:540, line:"vision",
    size:"minor", label:"bottom", labelLines:["Marr's Vision","Theory"],
    summary:"David Marr framed vision as a multi-level computational problem — from raw images through edge and surface representations to 3D understanding. His book Vision was published posthumously in 1982.",
    impact:"It influenced how researchers thought about computational vision as information processing, well before deep learning dominated the field.",
    human:"Seeing became a computational problem before image AI became visible to ordinary users.",
    paper:"David Marr, Vision (MIT Press, 1982)",
    link:"https://mitpress.mit.edu/9780262514620/vision/",
    related:["hog","alexnet","resnet"] },

  { id:"hog", name:"HOG", year:"2005", x:720, y:540, line:"vision",
    size:"minor", label:"top",
    summary:"Histogram of Oriented Gradients became an influential feature descriptor for object detection, especially pedestrian detection.",
    impact:"It represents the feature-engineering era of computer vision before deep networks took over.",
    human:"AI vision improved in technical systems before people saw image AI as creative or conversational.",
    paper:"Dalal & Triggs, Histograms of Oriented Gradients for Human Detection (CVPR, 2005)",
    link:"https://lear.inrialpes.fr/people/triggs/pubs/Dalal-cvpr05.pdf",
    related:["alexnet","imagenet","vision-theory"] },

  { id:"imagenet", name:"ImageNet", year:"2009", x:780, y:540, line:"vision",
    size:"major", label:"bottom",
    summary:"ImageNet assembled over 14 million labeled images across more than 20,000 categories, creating the benchmark that made the deep learning vision revolution measurable.",
    impact:"The annual ImageNet Large Scale Visual Recognition Challenge became the proving ground where deep learning first clearly surpassed traditional computer vision.",
    human:"A dataset became the catalyst for a revolution in how machines see.",
    paper:"Deng et al., ImageNet: A Large-Scale Hierarchical Image Database (CVPR, 2009)",
    link:"https://doi.org/10.1109/CVPR.2009.5206848",
    related:["hog","alexnet","resnet"] },

  { id:"alexnet", name:"AlexNet", year:"2012", x:850, y:540, line:"vision",
    size:"pivotal", label:"top",
    summary:"AlexNet dramatically improved ImageNet classification using a deep convolutional neural network trained with GPUs, winning ILSVRC 2012 by a large margin.",
    impact:"It helped ignite the modern deep learning wave, especially in computer vision.",
    human:"AI became better at recognizing images before most people understood why that mattered.",
    paper:"Krizhevsky, Sutskever & Hinton, ImageNet Classification with Deep CNNs (NeurIPS, 2012)",
    link:"https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html",
    related:["resnet","backprop","imagenet"] },

  { id:"resnet", name:"ResNet", year:"2015", x:980, y:540, line:"vision",
    size:"major", label:"top",
    summary:"Residual networks introduced skip connections that made very deep neural networks (100+ layers) trainable.",
    impact:"They pushed computer vision performance forward and influenced deep network design broadly.",
    human:"AI vision kept improving mostly out of sight, inside systems people used indirectly.",
    paper:"He et al., Deep Residual Learning for Image Recognition (arXiv, 2015; CVPR, 2016)",
    link:"https://arxiv.org/abs/1512.03385",
    related:["alexnet","transformers","multimodal"] },

  // ═══════════════════ NLP LINE (y=670) ══════════════════════════════════════
  { id:"nlp-eliza", name:"Chatbot ELIZA", year:"1966", x:300, y:670, line:"nlp",
    size:"major", label:"top", labelLines:["Chatbot","ELIZA"],
    summary:"ELIZA also belongs on the NLP line as an early landmark in human-computer conversation, using simple pattern matching to simulate dialogue.",
    impact:"It showed that language interfaces could feel meaningful even when the underlying system was shallow.",
    human:"People started responding emotionally to machine conversation much earlier than most histories suggest.",
    paper:"Weizenbaum, ELIZA (CACM, 1966)",
    link:"https://dl.acm.org/doi/10.1145/365153.365168",
    related:["eliza","turing","chatgpt"] },

  { id:"stat-mt", name:"Statistical MT", year:"1990s", x:520, y:670, line:"nlp",
    size:"minor", label:"bottom",
    summary:"Statistical machine translation shifted language processing toward probabilities learned from parallel corpora rather than hand-written rules. The IBM models (Brown et al., 1993) were foundational.",
    impact:"It moved NLP toward the data-driven tradition that later fed neural language models.",
    human:"Translation became one of the places where people quietly learned to accept machine language help.",
    paper:"Brown et al., The Mathematics of Statistical Machine Translation (Computational Linguistics, 1993)",
    link:"https://aclanthology.org/J93-2003/",
    related:["lstm","word2vec","transformers"] },

  { id:"lstm", name:"LSTM", year:"1997", x:620, y:670, line:"nlp",
    size:"major", label:"top",
    summary:"Long Short-Term Memory networks, introduced by Sepp Hochreiter and Jürgen Schmidhuber, solved the vanishing gradient problem for learning long-range dependencies in sequences.",
    impact:"LSTMs became the dominant architecture for NLP, speech recognition, and sequence modeling until transformers replaced them after 2017.",
    human:"Language AI improved in translation and text prediction, mostly out of sight inside products people used daily.",
    paper:"Hochreiter & Schmidhuber, Long Short-Term Memory (Neural Computation, 1997)",
    link:"https://doi.org/10.1162/neco.1997.9.8.1735",
    related:["backprop","word2vec","transformers"] },

  { id:"word2vec", name:"Word2Vec", year:"2013", x:700, y:670, line:"nlp",
    size:"major", label:"top",
    summary:"Word2Vec learned dense vector representations of words from large text corpora, helping popularize the idea that meaning could be captured in mathematical space.",
    impact:"It made semantic relationships computationally usable and helped move NLP toward neural representation learning.",
    human:"Meaning started becoming something systems could place in mathematical space.",
    paper:"Mikolov et al., Efficient Estimation of Word Representations in Vector Space (arXiv, 2013)",
    link:"https://arxiv.org/abs/1301.3781",
    related:["stat-mt","transformers","bert","lstm"] },

  { id:"transformers", name:"Transformers", year:"2017", x:850, y:670, line:"nlp",
    size:"pivotal", label:"top",
    summary:"The Transformer architecture, introduced in 'Attention Is All You Need,' used self-attention mechanisms to model relationships in sequences efficiently and at scale, eliminating the need for recurrence.",
    impact:"It became the foundation for virtually all modern large language models and many multimodal systems.",
    human:"The technical breakthrough arrived before most people knew their daily work was about to change.",
    paper:"Vaswani et al., Attention Is All You Need (NeurIPS, 2017)",
    link:"https://arxiv.org/abs/1706.03762",
    related:["bert","gpt2","transformer-station"] },

  { id:"bert", name:"BERT", year:"2018", x:980, y:670, line:"nlp",
    size:"major", label:"top",
    summary:"BERT used Transformer-based bidirectional pretraining to achieve state-of-the-art results on many language understanding benchmarks.",
    impact:"It showed the power of pretraining and fine-tuning as a general NLP pattern and improved Google Search.",
    human:"Search and language systems became more context-aware, mostly without users noticing.",
    paper:"Devlin et al., BERT (NAACL, 2019; arXiv, 2018)",
    link:"https://arxiv.org/abs/1810.04805",
    related:["transformers","gpt2","llms"] },

  { id:"gpt2", name:"GPT-2", year:"2019", x:1080, y:670, line:"nlp",
    size:"major", label:"top",
    summary:"GPT-2 demonstrated fluent large-scale text generation with a 1.5B-parameter Transformer language model. OpenAI initially withheld the full model over misuse concerns.",
    impact:"It pushed public attention toward language models that could generate extended, coherent text.",
    human:"Machine-written text indistinguishable from human writing became a real concern.",
    paper:"OpenAI, Better Language Models and Their Implications (2019)",
    link:"https://openai.com/index/better-language-models/",
    related:["bert","chatgpt","gpt4","gpt3"] },

  // ═══════════════════ TRANSFORMER HUB ══════════════════════════════════════
  { id:"transformer-station", name:"Transformer Station", year:"2017", x:1300, y:460, line:"transfer",
    size:"pivotal", label:"none",
    summary:"The Transformer Station is the map's convergence point: language, vision, machine learning, neural networks, and human adaptation all route into the modern AI era through the Transformer architecture.",
    impact:"It marks the architectural and cultural turning point that made today's generative AI boom possible.",
    human:"The technical infrastructure arrived before most people understood what was about to change.",
    paper:"Vaswani et al., Attention Is All You Need (NeurIPS, 2017)",
    link:"https://arxiv.org/abs/1706.03762",
    related:["transformers","bert","gpt2","chatgpt"] },

  // ═══════════════════ POST-TRANSFORMER STATIONS ════════════════════════════
  { id:"chatgpt", name:"ChatGPT", year:"2022", x:1840, y:150, line:"genai",
    size:"pivotal", label:"right", labelLines:["Generative AI","/ ChatGPT"],
    summary:"ChatGPT, launched November 30, 2022, made conversational generative AI visible to a mass public audience, reaching 100 million users within two months.",
    impact:"It changed the public imagination of AI from a background technology into a direct coworker, tutor, writer, and assistant.",
    human:"People started asking machines for answers, drafts, and advice instead of only searching the web.",
    paper:"OpenAI, Introducing ChatGPT (2022)",
    link:"https://openai.com/index/chatgpt/",
    related:["gpt3","gpt4","ai-coworker","transformer-station"] },

  { id:"gpt4", name:"GPT-4", year:"2023", x:1840, y:280, line:"neural",
    size:"pivotal", label:"right",
    summary:"GPT-4, released March 2023, expanded the capabilities of large language models with stronger reasoning, longer context, and multimodal input (text + images).",
    impact:"It accelerated the shift from chatbots as novelties to AI systems as workplace tools.",
    human:"The question shifted from whether AI could answer to whether people could trust and use the answer.",
    paper:"OpenAI, GPT-4 Technical Report (arXiv, 2023)",
    link:"https://arxiv.org/abs/2303.08774",
    related:["chatgpt","multimodal","agents"] },

  { id:"dalle", name:"DALL·E", year:"2021", x:1720, y:410, line:"ml",
    size:"major", label:"top",
    summary:"DALL·E, announced by OpenAI in January 2021, connected text prompts with image generation. DALL·E 2 (April 2022) refined the approach with diffusion models.",
    impact:"It made generative image creation feel accessible through ordinary language prompts.",
    human:"People began turning imagination into images through text prompts.",
    paper:"OpenAI, DALL·E: Creating Images from Text (2021)",
    link:"https://openai.com/index/dall-e/",
    related:["multimodal","chatgpt","transformer-station"] },

  { id:"multimodal", name:"Multimodal AI", year:"2023+", x:1840, y:410, line:"ml",
    size:"major", label:"right",
    summary:"Multimodal AI systems work across text, images, audio, video, and other inputs rather than only one medium.",
    impact:"They move AI closer to the mixed-media way people actually work and communicate.",
    human:"AI started to feel less like a chatbot and more like an interface for many kinds of work.",
    paper:"Multimodal learning overview",
    link:"https://en.wikipedia.org/wiki/Multimodal_learning",
    related:["gpt4","dalle","ai-everywhere"] },

  { id:"agents", name:"AI Agents", year:"2023+", x:1840, y:540, line:"vision",
    size:"major", label:"right",
    summary:"AI agents describe systems that can use tools, plan multi-step tasks, browse the web, write code, and act toward goals with varying degrees of autonomy.",
    impact:"They shift the interface from asking for an answer to delegating parts of a workflow.",
    human:"The interaction moves from asking to delegating.",
    paper:"Intelligent agent overview",
    link:"https://en.wikipedia.org/wiki/Intelligent_agent",
    related:["gpt4","ai-coworker","ai-everywhere"] },

  { id:"gpt3", name:"GPT-3", year:"2020", x:1700, y:670, line:"nlp",
    size:"major", label:"top",
    summary:"GPT-3 scaled the language model approach to 175 billion parameters, demonstrating strong few-shot and zero-shot performance across diverse tasks without fine-tuning.",
    impact:"It showed that scale itself could produce emergent language abilities and catalyzed the generative AI investment wave.",
    human:"Developers, writers, and researchers experienced machine-generated text that felt genuinely useful for the first time at scale.",
    paper:"Brown et al., Language Models are Few-Shot Learners (NeurIPS, 2020)",
    link:"https://arxiv.org/abs/2005.14165",
    related:["gpt2","chatgpt","llms"] },

  { id:"llms", name:"Large Language Models", year:"2020+", x:1840, y:670, line:"nlp",
    size:"major", label:"right",
    summary:"Large language models scaled Transformer-based training over massive text corpora and became general-purpose language interfaces.",
    impact:"They connected writing, search, summarization, code, tutoring, and workplace assistance into one interaction pattern.",
    human:"Natural language became a general interface for computer work.",
    paper:"Large language model overview",
    link:"https://en.wikipedia.org/wiki/Large_language_model",
    related:["gpt2","chatgpt","gpt4","gpt3"] },

  { id:"ai-coworker", name:"AI Enters the Workday", year:"2023+", x:1840, y:790, line:"human",
    size:"pivotal", label:"right", labelLines:["AI Enters","the Workday"],
    summary:"After generative AI entered mainstream tools, many people started treating AI less like a search box and more like a collaborator embedded in daily work.",
    impact:"This is the human arrival point of the map: not just smarter models, but changed work habits.",
    human:"AI became part of how people draft, summarize, plan, and make decisions at work.",
    paper:"Generative artificial intelligence overview",
    link:"https://en.wikipedia.org/wiki/Generative_artificial_intelligence",
    related:["chatgpt","agents","ai-everywhere"] },

  { id:"ai-everywhere", name:"AI Everywhere", year:"2020s", x:1840, y:880, line:"human",
    size:"major", label:"right",
    summary:"AI capabilities are increasingly embedded into productivity apps, phones, search, design tools, software development, and learning platforms.",
    impact:"The story moves from isolated AI systems to an ambient layer across everyday work and life.",
    human:"AI becomes less like a destination and more like a layer inside everything else.",
    paper:"Applications of artificial intelligence",
    link:"https://en.wikipedia.org/wiki/Applications_of_artificial_intelligence",
    related:["multimodal","agents","ai-coworker"] }
];

// ── DOM references ──────────────────────────────────────────────────────────
const routeLines       = document.getElementById("routeLines");
const routeLabels      = document.getElementById("routeLabels");
const stationsLayer    = document.getElementById("stationsLayer");
const timelineAxis     = document.getElementById("timelineAxis");
const transformerLayer = document.getElementById("transformerLayer");
const eraLayer         = document.getElementById("eraLabels");
const eraBandLayer     = document.getElementById("eraBands");
const panel            = document.getElementById("sidePanel");
const recent           = [];

// ── Helpers ─────────────────────────────────────────────────────────────────
function svgEl(name, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attrs).forEach(([key, val]) => el.setAttribute(key, val));
  return el;
}

function splitForLabel(text, max = 18) {
  if (text.length <= max) return [text];
  const words = text.split(" ");
  const lines = [];
  let current = "";
  words.forEach(word => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > max && current) { lines.push(current); current = word; }
    else { current = next; }
  });
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function renderMultiLineText(parent, lines, x, y, className, anchor = "middle", lineHeight = 15) {
  const text = svgEl("text", { x, y, class: className, "text-anchor": anchor });
  lines.forEach((line, i) => {
    const tspan = svgEl("tspan", { x, dy: i === 0 ? 0 : lineHeight });
    tspan.textContent = line;
    text.appendChild(tspan);
  });
  parent.appendChild(text);
  return text;
}

// ── Render era bands ─────────────────────────────────────────────────────────
function renderEras() {
  eraLabels.forEach(e => {
    eraBandLayer.appendChild(svgEl("rect", {
      x: e.x - e.w / 2, y: 36, width: e.w, height: 42, rx: 12, class: "era-band"
    }));
    renderMultiLineText(eraLayer, [e.text, e.sub], e.x, 55, "era-label", "middle", 15);
  });
}

// ── Render routes and left-side line labels ──────────────────────────────────
function renderRoutes() {
  routes.forEach(route => {
    const meta = lineMeta[route.line];
    routeLines.appendChild(svgEl("path", {
      d: route.d,
      class: `route route-${route.line} ${route.dashed ? "route-dashed" : ""}`,
      id: `route-${route.id}`,
      stroke: meta.color
    }));

    if (!route.hideLabel) {
      const circle = svgEl("circle", { cx: 74, cy: route.y, r: 18, fill: meta.color });
      const icon   = svgEl("text", { x: 74, y: route.y + 1, class: "line-icon", fill: "#fff", "text-anchor": "middle" });
      icon.textContent = meta.icon;
      routeLabels.append(circle, icon);
      const text = renderMultiLineText(routeLabels, route.labelLines, 108, route.y - 10, "line-label", "start", 18);
      text.setAttribute("fill", meta.color);
      if (route.line === "human") {
        const sub = svgEl("text", { x: 108, y: route.y + 36, class: "line-subtext" });
        sub.textContent = "emergent track";
        routeLabels.appendChild(sub);
      }
    }
  });

  ghostRoutes.forEach(g => {
    routeLines.appendChild(svgEl("path", { d: g.d, class: "route-ghost", id: `route-${g.id}` }));
  });
}

// ── Render Transformer hub ────────────────────────────────────────────────────
function renderTransformer() {
  transformerLayer.appendChild(svgEl("rect", { x: 1208, y: 348, width: 184, height: 224, rx: 30, class: "transformer-halo" }));
  transformerLayer.appendChild(svgEl("rect", { x: 1218, y: 360, width: 164, height: 200, rx: 22, class: "transformer-card" }));
  transformerLayer.appendChild(svgEl("rect", { x: 1230, y: 378, width: 140, height: 164, rx: 14, class: "transformer-inner" }));
  [["THE", 424], ["TRANSFORMER", 458], ["STATION", 492]].forEach(([text, y]) => {
    const t = svgEl("text", { x: 1300, y, class: "transformer-text" });
    t.textContent = text;
    transformerLayer.appendChild(t);
  });
  const yr = svgEl("text", { x: 1300, y: 520, class: "transformer-year" });
  yr.textContent = "2017";
  transformerLayer.appendChild(yr);

  // Small annotation inside hub
  const note = svgEl("text", { x: 1300, y: 538, class: "transformer-note" });
  note.textContent = "all lines converge";
  transformerLayer.appendChild(note);

  // Post-transformer annotation
  const postLabel = svgEl("text", { x: 1400, y: 340, class: "post-label" });
  postLabel.textContent = "Modern applications →";
  transformerLayer.appendChild(postLabel);

  // Click target
  const hit = svgEl("rect", { x: 1218, y: 360, width: 164, height: 200, rx: 22, fill: "transparent", style: "cursor:pointer" });
  hit.addEventListener("click", () => openStation("transformer-station"));
  transformerLayer.appendChild(hit);
}

// ── Label position calculator ─────────────────────────────────────────────────
function labelPosition(station) {
  const dx = station.dx || 0;
  const dy = station.dy || 0;
  if (station.label === "right")  return { x: station.x + 34 + dx,  y: station.y - 14 + dy, anchor: "start",  placement: "right"  };
  if (station.label === "bottom") return { x: station.x + dx,        y: station.y + 30 + dy, anchor: "middle", placement: "bottom" };
  if (station.label === "left")   return { x: station.x - 28 + dx,   y: station.y - 10 + dy, anchor: "end",    placement: "left"   };
  if (station.label === "none")   return null;
  return { x: station.x + dx, y: station.y - 39 + dy, anchor: "middle", placement: "top" };
}

// ── Render station dots and labels ────────────────────────────────────────────
function renderStations() {
  stations.filter(s => s.id !== "transformer-station").forEach(station => {
    const g = svgEl("g", {
      class: "station",
      tabindex: "0",
      role: "button",
      "aria-label": `${station.name}, ${station.year}`,
      id: `station-${station.id}`
    });

    const radius = station.size === "pivotal" ? 14 : station.size === "major" ? 11 : 7;

    // Invisible hit area for touch (minimum 22px radius = 44px touch target)
    const hitR = Math.max(radius + 10, 22);
    g.appendChild(svgEl("circle", { cx: station.x, cy: station.y, r: hitR, fill: "transparent", class: "station-hit" }));

    // Visible dot
    g.appendChild(svgEl("circle", {
      cx: station.x, cy: station.y, r: radius,
      class: `station-dot ${station.size}`
    }));

    // Label
    const pos = labelPosition(station);
    if (pos) {
      const max   = station.label === "right" ? 18 : 15;
      const lines = station.labelLines || splitForLabel(station.name, max);
      renderMultiLineText(g, lines, pos.x, pos.y, "station-label", pos.anchor, 15);
      const yearY = pos.y + (lines.length * 15) + (pos.placement === "bottom" ? 2 : 0);
      const year  = svgEl("text", { x: pos.x, y: yearY, "text-anchor": pos.anchor, class: "station-year" });
      year.textContent = station.year;
      g.appendChild(year);
    }

    g.addEventListener("click",   () => openStation(station.id));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openStation(station.id); } });
    stationsLayer.appendChild(g);
  });
}

// ── Render timeline axis ──────────────────────────────────────────────────────
function renderTimelineAxis() {
  timelineAxis.appendChild(svgEl("line", { x1: 300, y1: 980, x2: 1900, y2: 980, class: "timeline-line", "marker-end": "url(#arrowHead)" }));
  const markers = [
    [300,"1950s"],[430,"1960s"],[560,"1970s"],[680,"1980s"],
    [860,"1990s"],[1000,"2000s"],[1150,"2010s"],[1620,"2020s"],[1900,"Future"]
  ];
  markers.forEach(([x, label]) => {
    timelineAxis.appendChild(svgEl("circle", { cx: x, cy: 980, r: 5, class: "timeline-dot" }));
    const t = svgEl("text", { x, y: 1006, class: "timeline-text", "text-anchor": x === 1900 ? "end" : "middle" });
    t.textContent = label;
    timelineAxis.appendChild(t);
  });
}

// ── Which routes to highlight for a given station ─────────────────────────────
function activeRouteIdsForStation(station) {
  if (station.id === "transformer-station") return routes.map(r => r.id);

  const ids = routes.filter(r => r.line === station.line).map(r => r.id);

  // Ghost stations also highlight the symbolic line they branch from
  if (station.line === "ghost") {
    ids.push("symbolic-winter", "symbolic-terminal");
    routes.filter(r => r.line === "symbolic").forEach(r => ids.push(r.id));
  }

  return ids;
}

// ── Open station detail panel ─────────────────────────────────────────────────
function openStation(id) {
  const s = stations.find(st => st.id === id) || stations[0];

  // Reset states
  document.querySelectorAll(".station").forEach(el => el.classList.remove("selected", "related"));
  document.querySelectorAll(".route, .route-ghost").forEach(r => r.classList.remove("faint", "active"));

  // Highlight selected
  const selectedEl = document.getElementById(`station-${s.id}`);
  if (selectedEl) selectedEl.classList.add("selected");

  // Fade non-active routes, highlight active
  document.querySelectorAll(".route, .route-ghost").forEach(r => r.classList.add("faint"));
  activeRouteIdsForStation(s).forEach(rid => {
    const route = document.getElementById(`route-${rid}`);
    if (route) { route.classList.remove("faint"); route.classList.add("active"); }
  });

  // Mark related stations
  (s.related || []).forEach(relId => {
    const rel = document.getElementById(`station-${relId}`);
    if (rel) rel.classList.add("related");
  });

  // Fill panel content
  document.getElementById("panelKicker").textContent  = s.line === "transfer" ? "Transfer Station" : "Station";
  document.getElementById("panelTitle").textContent   = s.name;
  document.getElementById("panelYear").textContent    = s.year;
  document.getElementById("panelSummary").textContent = s.summary;
  document.getElementById("panelImpact").textContent  = s.impact;
  document.getElementById("panelHuman").textContent   = s.human || "No human-layer note added yet.";

  // Tags
  const tags = s.line === "transfer" ? ["neural","ml","vision","nlp","human"] : [s.line];
  document.getElementById("panelTags").innerHTML = tags.map(line => {
    const r = lineMeta[line] || { label: "Transfer", color: "#333" };
    return `<span class="tag" style="color:${r.color}; border-color:${r.color}33; background:${r.color}10">${r.label}</span>`;
  }).join("");

  // Paper / source
  document.getElementById("panelPaper").textContent = s.paper || "No source added yet.";
  const link = document.getElementById("panelPaperLink");
  if (s.link) { link.href = s.link; link.hidden = false; } else { link.hidden = true; }

  // Related chips
  document.getElementById("relatedStations").innerHTML = (s.related || []).map(relId => {
    const target = stations.find(st => st.id === relId);
    const label  = target ? target.name : relId;
    const tId    = target ? target.id   : "";
    return `<button class="related-chip" data-station="${tId}" type="button">${label}</button>`;
  }).join("");
  document.querySelectorAll(".related-chip").forEach(btn =>
    btn.addEventListener("click", () => btn.dataset.station && openStation(btn.dataset.station))
  );

  // Show panel
  panel.hidden = false;
  panel.classList.add("open");
  updateRecent(s);
}

// ── Recent stations tracker ───────────────────────────────────────────────────
function updateRecent(station) {
  const existing = recent.findIndex(s => s.id === station.id);
  if (existing >= 0) recent.splice(existing, 1);
  recent.unshift({ id: station.id, name: station.name });
  recent.splice(5);
  const box = document.getElementById("recentList");
  box.innerHTML = recent.length
    ? recent.map(s => `<button class="recent-pill" data-station="${s.id}" type="button">${s.name}</button>`).join("")
    : "No stations clicked yet.";
  box.querySelectorAll("button").forEach(btn =>
    btn.addEventListener("click", () => openStation(btn.dataset.station))
  );
}

// ── Timeline list view ────────────────────────────────────────────────────────
function renderTimelineView() {
  const box = document.getElementById("timelineList");
  const sorted = [...stations].sort((a, b) => {
    const ay = parseInt(String(a.year).match(/\d{4}/)?.[0] || "9999", 10);
    const by = parseInt(String(b.year).match(/\d{4}/)?.[0] || "9999", 10);
    return ay - by;
  });
  box.innerHTML = sorted.map(s => {
    const meta = lineMeta[s.line] || lineMeta.transfer;
    return `<div class="timeline-item" style="--accent:${meta.color}" data-station="${s.id}" tabindex="0" role="button"><strong>${s.name}</strong><span>${s.year} · ${meta.label}</span></div>`;
  }).join("");
  box.querySelectorAll(".timeline-item").forEach(item => {
    const handler = () => {
      openStation(item.dataset.station);
      document.getElementById("networkMap").scrollIntoView({ behavior: "smooth" });
    };
    item.addEventListener("click", handler);
    item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handler(); } });
  });
}

// ── Initial scroll: start from the left so route labels are visible ───────────
function centerInitialMap() {
  const mapScroll = document.getElementById("mapScroll");
  if (!mapScroll) return;
  setTimeout(() => { mapScroll.scrollLeft = 0; }, 40);
}

// ── Close panel ───────────────────────────────────────────────────────────────
function closePanel() {
  panel.classList.remove("open");
  panel.hidden = true;
  document.querySelectorAll(".route, .route-ghost").forEach(r => r.classList.remove("faint", "active"));
  document.querySelectorAll(".station").forEach(s => s.classList.remove("selected", "related"));
}

// ── Event bindings ────────────────────────────────────────────────────────────
document.getElementById("closePanel").addEventListener("click", closePanel);
document.getElementById("legendBtn").addEventListener("click", () =>
  document.getElementById("legendCard").classList.toggle("open")
);
document.getElementById("systemViewBtn").addEventListener("click", () => {
  document.getElementById("timelineView").hidden = true;
  document.getElementById("systemViewBtn").classList.add("active");
  document.getElementById("timelineViewBtn").classList.remove("active");
});
document.getElementById("timelineViewBtn").addEventListener("click", () => {
  document.getElementById("timelineView").hidden = false;
  document.getElementById("timelineViewBtn").classList.add("active");
  document.getElementById("systemViewBtn").classList.remove("active");
  document.getElementById("timelineView").scrollIntoView({ behavior: "smooth" });
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !panel.hidden) closePanel();
});

// Close panel if user clicks empty map area
document.getElementById("networkMap").addEventListener("click", e => {
  if (e.target.tagName === "svg" || e.target.closest(".era-bands") || e.target.closest("#timelineAxis")) {
    if (!panel.hidden) closePanel();
  }
});

// ── Boot ──────────────────────────────────────────────────────────────────────
renderEras();
renderRoutes();
renderTransformer();
renderStations();
renderTimelineAxis();
renderTimelineView();
openStation("transformer-station");
centerInitialMap();