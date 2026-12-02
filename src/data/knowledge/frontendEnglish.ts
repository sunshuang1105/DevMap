// English search names for the original frontend catalogue.
export const frontendEnglish: Record<string, string> = Object.fromEntries(`
variables|Variables and Data Types
value-reference|Primitives and Reference Types
objects|Objects and References
arrays-objects|Array and Object Operations
destructure|Destructuring Assignment
spread|Spread Syntax
copy|Shallow and Deep Copy
functions|Functions and Argument Passing
scope|Scope and Scope Chain
execution|Execution Context
this|JavaScript this Binding
prototype|Prototype Chain
class|Classes and Inheritance
proxy-reflect|Proxy and Reflect
sync-async|Synchronous and Asynchronous JavaScript
callbacks|Callback Functions
promise-chain|Promise Chaining
stack|Execution Context and Call Stack
microtasks|Tasks and Microtasks
timers|Timers
async-errors|JavaScript Asynchronous Error Handling
iterators|Iterators and Generators
html-document|HTML Document Structure
semantics|Semantic HTML
forms|HTML Forms
dom|Document Object Model
selectors|CSS Selectors
box-model|CSS Box Model
specificity|CSS Specificity
flex|Flexbox Layout
grid|CSS Grid
position|CSS Positioning
bfc|Block Formatting Context
responsive|Responsive Web Design
css-animation|CSS Animations
css-vars|CSS Custom Properties
browser-parts|Browser Architecture
rendering|Browser Rendering Pipeline
cssom|CSS Object Model
reflow|Layout and Repaint
cache|Browser Cache
http-status|HTTP Status Codes
cors|Cross-Origin Resource Sharing
token|Token Authentication
vue-base|Vue 3 Fundamentals
lifecycle|Vue Component Lifecycle
communication|Vue Component Communication
props-emit|Vue Component Props and Events
provide|Vue Provide and Inject
vue-proxy|Vue Reactive Proxy
tracking|Dependency Tracking
trigger|Reactive Update Triggering
vdom|Virtual DOM
diff|Virtual DOM Diff
vue-update|Vue Component Update Process
react-fn|React Function Components
react-props|React Props
react-state|React State
hooks|Custom React Hooks
context|React Context
ts-basics|TypeScript Basic Types
ts-interface|TypeScript Interfaces and Type Aliases
generics|TypeScript Generics
inference|Type Inference
guards|Type Guards
utility-types|Utility Types
modular|Modularity
code-splitting|Code Splitting
lazy|Lazy Loading
time-complexity|Time Complexity
space-complexity|Space Complexity
array-ds|Array Data Structure
string-ds|String Algorithms
hash-map|Hash Table
two-pointers|Two Pointers
sliding-window|Sliding Window
stack-ds|Stack Data Structure
queue|Queue Data Structure
linked-list|Linked List
tree|Binary Tree
dfs|Depth-First Search
bfs|Breadth-First Search
binary-search|Binary Search
sorting|Sorting Algorithms
recursion|Recursion
backtracking|Backtracking
dp|Dynamic Programming
greedy|Greedy Algorithms
js-coding|JavaScript Implementation Exercises
requirements|Requirements Analysis
project-layout|Project Directory Structure
component-design|Component Design
api-management|API Management
permissions|Frontend Navigation Permissions
axios|Axios Request Wrapper
app-errors|Application Error Handling
deploy|Web Application Deployment
observability|Logging and Observability
`.trim().split('\n').map(row => row.split('|')))
