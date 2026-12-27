// The longer notes under each topic, keyed by the topic's `figure` name in content.js.
//   how    paragraphs explaining the idea
//   now    what has been shown so far: [text, link]
//   hard   what is still unsolved
//   first  how to read the starting paper
//   next   the second paper: [title, authors and year, link, why read it]
//   learn  free resources: [kind, name, link, note]
//   check  the test for "I understand this"
// Sources were last checked in December 2026.
const arxiv = (id) => `https://arxiv.org/abs/${id}`;

const GUIDE = {
  "world-model": {
    how: [
      "Think of catching a ball. You do not calculate every possibility. You picture where the ball is going and move there. A world model gives software that same inner picture: put in the current state and an action, and it returns the likely next state.",
      "There are two main ways to build one. Some models generate the next video frame in full, so a person can look around inside the result. Others predict only a compact summary of the next moment, which drops details like leaves moving in the background and keeps what matters for choosing an action.",
    ],
    now: [
      ["DreamerV3 learned over 150 different tasks with one configuration by improving its behaviour inside imagined futures.", arxiv("2301.04104")],
      ["V-JEPA 2 was trained on more than a million hours of internet video, then used a small amount of robot data to plan actions.", arxiv("2506.09985")],
      ["Google DeepMind announced Genie 4 in October 2026, a research model that generates interactive scenes in real time, with sound.", "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/introducing-genie-4/"],
    ],
    hard: "Small prediction errors add up, so a long imagined future drifts away from reality. A video that looks right can also break simple physics, and good looks are not proof of good planning.",
    first: "Open the interactive version beside the PDF and play the demos first. Then follow the three parts in order: the part that sees, the part that remembers, and the small part that acts.",
    next: ["Mastering Diverse Domains through World Models", "Hafner et al., 2023", arxiv("2301.04104"), "Shows the same idea scaled up until one recipe works almost everywhere."],
    learn: [
      ["Try", "World Models, interactive article", "https://worldmodels.github.io/", "The starting paper with playable demos."],
      ["Read", "DreamerV3 project page", "https://danijar.com/project/dreamerv3/", "Short videos of what the agent imagines."],
      ["Code", "MuJoCo", "https://github.com/google-deepmind/mujoco", "A free physics simulator for your own experiments."],
    ],
    check: "You can explain why an agent might prefer to predict a summary of the future over a full picture of it.",
  },
  agent: {
    how: [
      "A plain language model gives one reply and stops. An agent is the same model placed in a loop with tools. It reads the goal, picks a tool, looks at what came back, and decides what to do next until the job is finished or it gives up.",
      "The model is only one part. Much of the work is in the surroundings: which tools exist, how clearly they report errors, what the agent may do without asking, and how it knows that it is done.",
    ],
    now: [
      ["SWE-bench tests agents on 2,294 real GitHub issues from 12 Python projects. It became a standard way to measure coding agents.", arxiv("2310.06770")],
      ["By September 2026 scores on its Verified set had saturated, and the evaluator Vals AI stopped running it on new models.", "https://www.vals.ai/benchmarks/swebench"],
    ],
    hard: "Errors multiply. If each step works 95% of the time, a 20-step task finishes correctly only about 36% of the time. Agents can also be misled by instructions hidden in the pages and files they read.",
    first: "Look at the example traces before the results tables. Compare the runs that only think, the runs that only act, and the runs that do both.",
    next: ["SWE-bench: Can Language Models Resolve Real-World GitHub Issues?", "Jimenez et al., 2023", arxiv("2310.06770"), "Teaches how to judge an agent by finished work and not by how confident it sounds."],
    learn: [
      ["Course", "Hugging Face AI Agents Course", "https://huggingface.co/learn/agents-course", "Starts from zero, with exercises."],
      ["Read", "Building effective AI agents", "https://www.anthropic.com/engineering/building-effective-agents", "Simple patterns, and when an agent is not needed."],
      ["Read", "LLM Powered Autonomous Agents", "https://lilianweng.github.io/posts/2023-06-23-agent/", "A clear tour of planning, memory and tools."],
    ],
    check: "You can draw the loop from memory and name two places where it can go wrong without anyone noticing.",
  },
  reward: {
    how: [
      "Some answers can be marked by a program: a number is right or wrong, and code passes its tests or fails. That makes practice cheap. The model writes many attempts at the same problem, a checker marks them, and training makes the successful kind of attempt more likely.",
      "GRPO, a common method, compares each attempt with the others for the same question. An attempt is pushed up if it beat the group average and pushed down if it fell below, so no separate judge model is needed.",
    ],
    now: [
      ["DeepSeek-R1 reported that reasoning habits such as checking its own work can emerge from reinforcement learning, without people writing out the reasoning.", arxiv("2501.12948")],
      ["Tina trained small adapters on a 1.5B model and reported strong reasoning gains for about 9 US dollars, which puts this topic within a student's budget.", arxiv("2504.15777")],
    ],
    hard: "When every attempt is right, or every attempt is wrong, the group comparison is zero and nothing is learned. A single mark at the end also does not say which step was the mistake. And many useful tasks have no automatic checker.",
    first: "Begin with the version trained by reinforcement learning alone and look at how its answers change during training. Save the distillation section for a second reading.",
    next: ["DeepSeekMath", "Shao et al., 2024", arxiv("2402.03300"), "This is where GRPO is introduced. Work through its equation with a group of four answers."],
    learn: [
      ["Course", "Spinning Up in Deep RL", "https://spinningup.openai.com/", "The background: policies, rewards and gradients."],
      ["Code", "GRPO Trainer guide", "https://huggingface.co/docs/trl/grpo_trainer", "Run GRPO on a small model with your own reward."],
      ["Read", "VeriGate", arxiv("2605.30451"), "A 2026 paper that explains the zero-learning problem well."],
    ],
    check: "You can take four attempts marked 1, 0, 0 and 1 and say which are pushed up, which are pushed down, and why.",
  },
  forgetting: {
    how: [
      "A network keeps everything it knows in one shared set of weights. When you train it on something new, those same weights move, and older skills that relied on them can break. This is called catastrophic forgetting.",
      "Most remedies fall into three groups. Replay mixes old examples into new training. Protection slows down changes to weights that mattered before. Expansion adds new parts and leaves the old ones alone. Each one pays in a different way: storage, flexibility or size.",
    ],
    now: [
      ["Google researchers proposed Nested Learning, which treats a model as several learning processes running at different speeds.", arxiv("2512.24695")],
      ["Titans adds a memory module that goes on learning during use, after training has ended.", arxiv("2501.00663")],
      ["Fine-tuning with LoRA was found to learn less than full fine-tuning, but also to forget less.", arxiv("2405.09673")],
    ],
    hard: "There is no general cure yet. Results also depend heavily on the test: a method can look strong when it is told which task it is facing, and weak when it has to work that out.",
    first: "Focus on the picture of two overlapping regions of good weights. The rest of the paper is about staying inside the overlap.",
    next: ["A Comprehensive Survey of Continual Learning", "Wang et al., 2023", arxiv("2302.00487"), "A map of the whole field. Use it to look up methods, not to read from start to end."],
    learn: [
      ["Code", "Avalanche", "https://avalanche.continualai.org/", "A library with standard tests and methods built in."],
      ["Read", "Introducing Nested Learning", "https://research.google/blog/introducing-nested-learning-a-new-ml-paradigm-for-continual-learning/", "The idea explained by its authors."],
    ],
    check: "You can explain why learning only from new data harms old skills, and what replay costs you in return.",
  },
  recurrent: {
    how: [
      "Attention compares each new token with every earlier one. That is powerful, but doubling the text makes roughly four times as many comparisons. A recurrent layer keeps a summary of fixed size and updates it once per token, so double the text means only double the work.",
      "The catch is the summary. Something must be left out, and the model has to choose before it knows what will be asked. Mamba's contribution was letting the input itself decide what to keep and what to drop.",
    ],
    now: [
      ["Mamba reported up to 5 times the throughput of Transformers at inference, with cost growing in line with length.", arxiv("2312.00752")],
      ["A Meta-led study compared ways to mix attention with Mamba layers, and found that hybrids balance quality and efficiency well, especially on long text.", arxiv("2510.04800")],
    ],
    hard: "Exact recall is the weak spot. Copying a phone number from much earlier in a text is easy with attention and difficult with a fixed-size memory. That is why many recent designs keep a few attention layers.",
    first: "Read the introduction and the selective-copying experiment first. The hardware section can wait.",
    next: ["RWKV: Reinventing RNNs for the Transformer Era", "Peng et al., 2023", arxiv("2305.13048"), "A second route to the same goal, which helps you see what the two have in common."],
    learn: [
      ["Read", "The Annotated S4", "https://srush.github.io/annotated-s4/", "State-space models built line by line in code."],
      ["Code", "Mamba", "https://github.com/state-spaces/mamba", "The authors' implementation."],
      ["Read", "The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "Read this first if attention is new to you."],
    ],
    check: "You can say what a fixed-size memory saves, and name a task where it should lose to attention.",
  },
  experts: {
    how: [
      "In an ordinary model every weight works on every token. A mixture of experts splits part of each layer into many smaller networks. A router scores them for each token and only the best few run, so the model can hold far more than it uses at any moment.",
      "The name can mislead. Experts are not neatly labelled as the maths one or the French one. They specialise in whatever split helped during training, and that is often hard to describe in words.",
    ],
    now: [
      ["Mixtral gives each token access to 47B parameters while using only 13B.", arxiv("2401.04088")],
      ["DeepSeek-V3 has 671B parameters in total and activates 37B for each token.", arxiv("2412.19437")],
    ],
    hard: "Routers tend to pick favourites, which leaves some experts barely trained. All the experts must also stay in memory even when idle, so these models save computing time but not storage.",
    first: "The Switch paper sends each token to a single expert, which is the simplest case. Draw that diagram, then read how the extra loss keeps the load even.",
    next: ["Mixtral of Experts", "Jiang et al., 2024", arxiv("2401.04088"), "A short paper on an open model, including a look at what the router actually learned."],
    learn: [
      ["Read", "Mixture of Experts Explained", "https://huggingface.co/blog/moe", "History, training and serving in one article."],
      ["Code", "nanoGPT", "https://github.com/karpathy/nanoGPT", "Small enough to add a router to in a weekend."],
    ],
    check: "You can explain how a model can have 671B parameters and still answer with the effort of a much smaller one.",
  },
  adapter: {
    how: [
      "Full fine-tuning changes every weight, which needs a lot of memory. LoRA freezes the original model and trains two thin matrices beside each large one. Multiplied together they make a full-size correction, but with a small fraction of the numbers to learn.",
      "QLoRA goes further by storing the frozen model in 4 bits per weight. The base becomes small enough for modest hardware, while the thin matrices are trained at higher precision.",
    ],
    now: [
      ["QLoRA fine-tuned a 65B model on a single GPU with 48GB of memory.", arxiv("2305.14314")],
      ["A careful comparison found that LoRA falls behind full fine-tuning on hard new skills, but better preserves what the model already knew.", arxiv("2405.09673")],
    ],
    hard: "Good data matters more than settings. A few hundred clean examples can beat many messy ones. Fine-tuning also teaches style and format more reliably than it teaches new facts, and retrieval is often the better tool for facts.",
    first: "Read the summary of its three memory-saving ideas, then the section on data quality. Come back for the number format when you need it.",
    next: ["LoRA: Low-Rank Adaptation of Large Language Models", "Hu et al., 2021", arxiv("2106.09685"), "The original idea. The key equation is one line long."],
    learn: [
      ["Code", "PEFT", "https://huggingface.co/docs/peft", "The standard library for adapters, with short examples."],
      ["Code", "QLoRA", "https://github.com/artidoro/qlora", "The code released with the paper."],
    ],
    check: "You can work out how many numbers a rank-8 adapter trains for a 512 by 512 layer. The slider above will confirm it.",
  },
  denoise: {
    how: [
      "Most language models write one token after another and cannot go back. A text diffusion model starts with a row of blanks and fills them over several rounds. In each round it fixes the words it is most sure of, and those words help it guess the rest.",
      "Training is easy to picture: hide a random share of the words in real text and ask the model to restore them. Learn to do that with a few words hidden, and also with nearly all of them hidden, and you can generate from nothing.",
    ],
    now: [
      ["LLaDA, an 8B open model trained from scratch, was reported to be competitive with LLaMA3 8B at in-context learning.", arxiv("2502.09992")],
      ["Mercury Coder Mini was measured at 1,109 tokens per second on an NVIDIA H100, by filling in many tokens at once.", arxiv("2506.17298")],
    ],
    hard: "The length of the answer often has to be chosen in advance. Using fewer rounds is faster but costs quality. Many tricks that speed up ordinary models also need to be redesigned.",
    first: "Study the sampling figure until you can describe each round. Then read the reversal test, where writing in any order is a clear advantage.",
    next: ["Simple and Effective Masked Diffusion Language Models", "Sahoo et al., 2024", arxiv("2406.07524"), "Shows that the training goal is a weighted mix of familiar fill-in-the-blank losses."],
    learn: [
      ["Try", "LLaDA project page", "https://ml-gsai.github.io/LLaDA-demo/", "Watch text appear out of order."],
      ["Read", "MDLM project page", "https://s-sahoo.com/mdlm/", "A visual summary of the second paper."],
      ["Code", "LLaDA", "https://github.com/ML-GSAI/LLaDA", "Model weights and sampling code."],
    ],
    check: "You can explain why this model can use words on the right to choose a word on the left.",
  },
  robot: {
    how: [
      "A robot foundation model extends a model that already understands pictures and language. It sees the camera image, reads an instruction such as put the cup on the plate, and produces motor commands in place of a sentence.",
      "The knowledge of what a cup is comes from internet data. The knowledge of how to move comes from demonstrations, usually recorded while a person guides the robot. The second kind is slow and costly to collect, and it is the main limit.",
    ],
    now: [
      ["OpenVLA is a 7B open model trained on 970,000 real robot demonstrations.", arxiv("2406.09246")],
      ["NVIDIA's December 2026 review of the field reports a sharp rise in world-action models, which predict the scene and the action together.", "https://research.nvidia.com/labs/srl/projects/vla-iclr-2027/"],
    ],
    hard: "A policy that works in one kitchen may fail in the next. Comparing results is difficult because every lab has different robots and tasks, and a high score in simulation does not guarantee success on real hardware.",
    first: "Read how an action becomes a token, since that is the bridge between language and movement. Then look at which tests it failed.",
    next: ["π0: A Vision-Language-Action Flow Model", "Black et al., 2024", arxiv("2410.24164"), "Produces smooth continuous movement in place of separate action tokens."],
    learn: [
      ["Code", "LeRobot", "https://github.com/huggingface/lerobot", "Datasets, models and low-cost robot designs."],
      ["Read", "OpenVLA project page", "https://openvla.github.io/", "Videos of real successes and comparisons."],
      ["Code", "MuJoCo", "https://github.com/google-deepmind/mujoco", "Practise without owning a robot."],
    ],
    check: "You can explain why internet data teaches a robot what a cup is, but not how to pick one up.",
  },
  proof: {
    how: [
      "A proof assistant such as Lean checks every step of a proof with strict rules. A language model can suggest steps freely, including wrong ones, because the checker rejects anything that does not follow. Creative guessing is paired with a judge that cannot be talked round.",
      "This also makes good training data. Each accepted proof is known to be valid, so a model can practise on thousands of problems and learn from the checker's verdict alone.",
    ],
    now: [
      ["AlphaProof solved three of the five non-geometry problems at the 2024 International Mathematical Olympiad. Together with AlphaGeometry 2 it reached a silver medal score, after days of computing.", "https://research.google/pubs/olympiad-level-formal-mathematical-reasoning-with-reinforcement-learning/"],
      ["DeepSeek-Prover-V2 is an open model for Lean 4 that breaks a hard theorem into smaller goals and proves each one.", arxiv("2504.21801")],
    ],
    hard: "The checker confirms the proof, not the question. If the theorem was translated into Lean wrongly, you get a perfect proof of the wrong statement. Choosing which results are worth proving is still human work.",
    first: "Follow one worked example from goal to finished proof. Then read how the system searches the library for facts it can use, which is the paper's main idea.",
    next: ["DeepSeek-Prover-V2", "Ren et al., 2025", arxiv("2504.21801"), "Joins informal reasoning with formal checking, and links this topic to reinforcement learning."],
    learn: [
      ["Course", "Mathematics in Lean", "https://leanprover-community.github.io/mathematics_in_lean/", "A free book you complete by writing proofs."],
      ["Code", "LeanDojo", "https://leandojo.org/", "Tools and data for connecting models to Lean."],
    ],
    check: "You can explain why a wrong suggestion is harmless here, and why a wrong theorem statement is not.",
  },
  retrieval: {
    how: [
      "A model's own knowledge is fixed when training ends. Retrieval gives it an open book. Your documents are cut into passages, each passage is turned into a list of numbers that captures its meaning, and the closest matches to a question are placed in front of the model.",
      "Most failures happen before the model writes a word. If the right passage was cut in half, or never found, even an excellent model will answer badly. Measure the search on its own first.",
    ],
    now: [
      ["GraphRAG builds a map of people, places and ideas from the documents, which helps with broad questions such as what the main themes are.", arxiv("2404.16130")],
      ["Researchers found that models often use facts at the start and end of a long input better than facts in the middle, so finding fewer, better passages still matters.", arxiv("2307.03172")],
    ],
    hard: "The system must know when nothing useful was found. It should also show where each claim came from, handle documents that disagree, and respect who is allowed to see what.",
    first: "Concentrate on the diagram with a retriever and a generator. The two variants in the paper matter less today than the split itself.",
    next: ["Lost in the Middle", "Liu et al., 2023", arxiv("2307.03172"), "Short, practical, and easy to repeat with a model you have."],
    learn: [
      ["Code", "Sentence Transformers", "https://sbert.net/", "Turn text into searchable numbers in a few lines."],
      ["Code", "Faiss", "https://github.com/facebookresearch/faiss", "Fast search over millions of passages."],
    ],
    check: "You can look at a wrong answer and tell whether the search failed or the writing failed.",
  },
  feature: {
    how: [
      "You can read every number inside a network and still not know what it is doing. One reason is that a single neuron often responds to several unrelated things, because the network packs in more ideas than it has neurons.",
      "A sparse autoencoder tries to unpack that mix. It rewrites the activity of a layer using a much larger set of features, with only a few allowed on at once. Many of those features turn out to match something a person can name.",
    ],
    now: [
      ["OpenAI researchers studied how to train much larger sparse autoencoders, and how to measure whether the features are any good.", arxiv("2406.04093")],
      ["Anthropic's circuit tracing work links features into graphs that show steps a model took to reach one answer.", "https://transformer-circuits.pub/2025/attribution-graphs/methods.html"],
    ],
    hard: "A tidy label can be wrong. People tend to name a feature after its strongest examples and miss the rest. Two training runs can also find different features, and these tools still explain only part of what a model does.",
    first: "Make sure you can explain the word superposition before moving on. Then look for the experiment that changes a feature and watches the output, since that is stronger evidence than a label.",
    next: ["Scaling and evaluating sparse autoencoders", "Gao et al., 2024", arxiv("2406.04093"), "A simpler training method and better ways to test the result."],
    learn: [
      ["Try", "Neuronpedia", "https://www.neuronpedia.org/", "Browse and test real features in your browser."],
      ["Read", "Zoom In: An Introduction to Circuits", "https://distill.pub/2020/circuits/zoom-in/", "A beautiful first article on the subject."],
      ["Code", "TransformerLens", "https://github.com/TransformerLensOrg/TransformerLens", "Look inside small language models."],
    ],
    check: "You can explain why seeing a feature light up is not enough, and what experiment you would run next.",
  },
};

// "Which topic suits you?" Each path lists topics by their `figure` name.
const PATHS = [
  { title: "I want to build useful tools", note: "Quick to start and easy to show other people.", topics: ["agent", "retrieval", "adapter"] },
  { title: "I like robots and games", note: "Simulators are free, so no hardware is needed.", topics: ["world-model", "robot"] },
  { title: "I enjoy maths and careful proof", note: "Every result here can be checked.", topics: ["proof", "reward"] },
  { title: "I want to design new models", note: "Best once you have trained a small transformer.", topics: ["recurrent", "experts", "denoise"] },
  { title: "I am curious how models think", note: "Small models are enough for real experiments.", topics: ["feature", "forgetting"] },
];

// Free ways to learn the basics, in a sensible order: [name, link, note]
const BASICS = [
  ["Neural networks, by 3Blue1Brown", "https://www.3blue1brown.com/topics/neural-networks", "See what a network does before you write one."],
  ["PyTorch tutorials", "https://docs.pytorch.org/tutorials/", "Learn the tool that most papers use."],
  ["Practical Deep Learning, by fast.ai", "https://course.fast.ai/", "Train working models from the first lesson."],
  ["Neural Networks: Zero to Hero", "https://karpathy.ai/zero-to-hero.html", "Build a small GPT by hand with Andrej Karpathy."],
  ["The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "The design behind almost every topic here."],
  ["NPTEL", "https://nptel.ac.in/", "Free courses from the IITs and IISc, including machine learning."],
];
