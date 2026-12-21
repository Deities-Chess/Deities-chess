// Apply the saved theme before the page is drawn, so it does not flash
try {
  var k = localStorage.getItem("dc-skin");
  if (k && k !== "porphyry") document.documentElement.dataset.skin = k;
} catch (e) {}
