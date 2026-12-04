**Q1 — What is React?**

React is a JavaScript library for building user interfaces using reusable components. It uses a declarative approach where the UI is derived from application state. When state changes, React updates the necessary parts of the UI rather than requiring us to manually manipulate the DOM.

**Q2 — Why use React instead of Vanilla JavaScript?**

React helps us build complex and interactive user interfaces more efficiently than manually manipulating the DOM with vanilla JavaScript. It provides a component-based architecture for reusability and a declarative model where the UI is derived from state. When the state changes, React handles updating the necessary UI. For very simple applications, vanilla JavaScript may be sufficient, but React becomes especially useful as the application grows in complexity.

## Q3 — What is an SPA (Single Page Application)?

An **SPA** is a web application that loads a main HTML page once and then **updates the content dynamically without doing a full-page reload for every interaction or navigation**

**Q4 — What is a React component?**

A React component is a reusable and independent piece of UI. Components allow us to split an application into smaller, maintainable pieces, and they can receive data through props and manage their own state and behavior. Modern React applications primarily use functional components with hooks. Components are composed together to form a component tree representing the application's UI.

**Q5 — What is JSX?**

JSX (JavaScript XML) is a syntax extension for JavaScript that lets us describe UI using HTML-like syntax directly inside JavaScript.

## Q6 — What are Props in React?

Props are read-only values passed from a parent component to a child component. They allow components to receive data or callback functions and make components reusable. React follows one-way data flow, so props normally flow from parent to child. If a child needs to communicate an event back to its parent, the parent can pass a callback function as a prop.

**Q7 — What is State, and what is** `useState`**?**
