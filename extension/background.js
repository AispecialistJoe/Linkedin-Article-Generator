// LinkedIn Viral Article Generator AI - background.js

chrome.runtime.onInstalled.addListener(() => {
  console.log('LinkedIn Viral Article Generator AI Extension Installed');
});

// You can add context menu items here if you want to allow users to 
// right-click on a highlighted topic to generate content.
/*
chrome.contextMenus.create({
  id: "generateViralContent",
  title: "Generate Viral LinkedIn Content",
  contexts: ["selection"]
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "generateViralContent") {
    // Handle generation from selection
  }
});
*/
