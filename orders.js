const sheetURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQpfW2KwgFR2jOa8Gp-g86AV649PjC4DGhQ_UQLgUmH3Zif1G-66yCZ-AjLUYRLl0svYBSSxWc907gV/pub?output=csv";

fetch(sheetURL)
  .then(res => res.text())
  .then(data => {
    console.log(data);

    const rows = data.split("\n");

    rows.forEach(row => {
      console.log(row);
    });
  });