// Owner-editable copy. Each group is selected independently and shown one line at a time.
const bank = (when, lines) => lines.map((text,index)=>({id:when+'-'+(index+1),text,when}));
export const greetings = [
  ...bank('morning',["Morning. The archive’s open.","Morning. Pick a file.","Morning. Start with a project?","Morning. The work is ready to browse.","Morning. Take a look around.","Morning. Where to first?"]),
  ...bank('afternoon',["Afternoon. Short tour or the long one?","Afternoon. Where should we start?","Afternoon. A quick look at the work?","Afternoon. I can help find a file.","Afternoon. Pick a world.","Afternoon. One project or the full index?"]),
  ...bank('evening',["Evening. Good hour for the deep files.","Evening. Take your time with the archive.","Evening. Want a short tour?","Evening. Look up a project?","Evening. Which world are you after?","Evening. The case files are open."]),
  ...bank('late',["Still up? The archive is open.","Late hour. I can find a short read.","Still up? Try one project file.","The archive keeps late hours.","Late visit. Where to?","Still up? Browse at your own pace."]),
  ...bank('home',["Four worlds. Where to?","Start with one project.","Take a quick tour.","Ask about any project.","Pick a world to explore.","See the work in two minutes."]),
  ...bank('projects',["Pick a world and I’ll point out a file.","Start in the studio or follow the signal.","The index has every project.","Choose a world to look inside.","Need a starting point? Try the studio.","Each world has its own set of project files."]),
  ...bank('web',["The studio floor. Start with a live site.","See the design work in context.","Open a studio project.","Look at a client file.","Try a project with a capture.","Find the first design decision."]),
  ...bank('education',["The learning lab. Start with Lernio AI.","Follow a study session.","Find a project for coursework.","See the learning tools in use.","Open an academic project.","Start with a capture from the lab."]),
  ...bank('engineering',["The workshop. Follow the signal.","Start with the circuit workspace.","See what went into the build.","Open an engineering file.","Look at the implementation.","Start with the hardware projects."]),
  ...bank('ai',["The machine room. Mind the context layers.","See how the agent workspace fits together.","Open an AI project.","Start with an interface capture.","Ask about local context.","Look inside a case file."]),
  ...bank('case',["Want the stack in one line?","Ask what went into this project.","See the evidence on file.","Ask why it was built.","Find a related project.","Want the implementation details?"]),
  ...bank('about',["Computer engineering and IoT, Pune.","See the work behind the background.","Ask about the technologies on file.","Start with a project example.","See what Yash has built.","Find the skills in the project records."]),
  ...bank('contact',["Tell Yash what you’re building.","A sentence is enough to start.","Share the project that caught your eye.","Open the contact details.","Tell Yash what you want to make.","Start with the idea you have."]),
  ...bank('missing',["That file’s missing. The archive isn’t.","The project index is still here.","Try the complete index.","Go back to the project files.","Pick a world from the archive.","Ask me to find another project."]),
  ...bank('returning',["Welcome back. The project files are open.","Back again. Pick up with a project?","Continue through the archive.","Welcome back. See an unseen file?","Back again. The worlds are open.","Take another look around."]),
  ...bank('github',["Find the work behind the code.","Read a project record.","Ask about how it was built.","Start with the implementation.","See the proof behind a project.","Follow a technical decision."]),
  ...bank('linkedin',["Start with a project role.","Ask about a project’s evidence.","See the work in two minutes.","Open a project case file.","Compare two published projects.","Take the hiring tour."]),
  ...bank('search',["Look up a project or technology.","Find the project you came for.","Search the published records.","Start with the complete index.","Find a capture on file.","Open a project by name."])
];

export const languages = [
  {id:'en',label:'English',text:''},
  {id:'namaskar',label:'नमस्कार',text:'नमस्कार',needsReview:true},
  {id:'marathi',label:'मराठी',text:'नमस्कार. प्रकल्प पाहूया?',needsReview:true},
  {id:'hindi',label:'हिन्दी',text:'नमस्ते। कोई प्रोजेक्ट देखें?',needsReview:true}
];
export const nudges = bank('idle',[
  'Only have two minutes? Take the short tour.',
  'Want proof? Start with a project that has a capture.',
  'Looking for a stack? Ask about a technology.',
  'Use the project index to browse all four worlds.',
  'Ask why a project was built.',
  'Pick two projects to compare.'
]);
export const actionsCopy = {
  cancel:'Cancel', undo:'Back to where I was', canceled:'Action canceled.',
  privacy:'I answer from published records and don’t check live sites. Questions stay in this browser.',
  memory:'Keep track of what you’ve seen on this device?',
  memoryOn:'Passport is on. It stores project visits and completed tours on this device.',
  memoryOff:'Passport is off. Only this session’s conversation is kept.',
  available:'Recommendation ready'
};
