/* if the window that came with an update does not open, the one inside the program does */
setTimeout(function () {
  if (!document.getElementById("root").firstChild && location.search !== "?own") location.replace("?own");
}, 4000);
