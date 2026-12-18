import * as spa from "./ux-spa.js";
import * as gen from "./general-services.js";

let renderCommaDelimitedNames = (data) => {
  let cellEle = document.createElement("span");
  cellEle.style.cssText = "display: grid; position: relative;";
  let displayEle = document.createElement("div");
  displayEle.classList.add(`tablet-view-cell-ellipsis`);
  displayEle.style.cssText =
    "white-space: nowrap; overflow: hidden; text-overflow: ellipsis;";
  displayEle.innerText = data;
  let fullValueEle = document.createElement("div");
  fullValueEle.classList.add(`tablet-view-cell-full-data`);
  fullValueEle.style.cssText = "top: 20px";
  data.split(",").forEach((name) => {
    let nameEle = document.createElement("div");
    nameEle.innerText = name.trim();
    fullValueEle.appendChild(nameEle);
  });
  cellEle.appendChild(displayEle);
  cellEle.appendChild(fullValueEle);
  return cellEle;
};

let renderShareholderType = (data) => {
  let displayData = data;
  if (data === "W") {
    displayData = "Writer";
  } else if (data === "P") {
    displayData = "Publisher";
  }
  let cellEle = document.createElement("span");
  cellEle.innerText = displayData;
  return cellEle;
};

let navigateToPage = (pageNumber) => {
  console.log("navigateToPage.pageNumber", pageNumber);
  getData();
};

let records = [];
let totalRecords = 400;

const randomNumber = () => Math.floor(Math.random() * totalRecords) + 1;

for (let i = 0, limit = totalRecords; i < limit; i++) {
  records.push({
    title: `Name ${randomNumber()}`,
    workNo: `# ${i}`,
    ISWC: `${randomNumber()}-${randomNumber()}-${randomNumber()}`,
    shareholderName: `Share Holder, Share Holder, Share Holder, Share Holder, Share Holder, Share Holder, Share Holder, Share Holder, Share Holder, Share Holder`,
    affiliation: `Affi_${i}`,
    contact: {},
    shareholders: [
      {
        name: `Holder ${randomNumber()}`,
        marieNo: `Marie_${i}`,
        IPI: `${randomNumber()}`,
        role: `Admin`,
        affiliation: `Affi ${randomNumber()}`,
        contact: [],
      },
      {
        name: `Holder ${randomNumber()}`,
        marieNo: `Marie_${i}`,
        IPI: `${randomNumber()}`,
        role: `User`,
        affiliation: `Affi ${randomNumber()}`,
        contact: [
          {
            CONTACT_NAME: `Contact Holder ${randomNumber()}`,
            EMAIL: `Marie ${randomNumber()}`,
            WEBSITE: `Affi ${randomNumber()}`,
          },
        ],
      },
      {
        name: `Holder ${randomNumber()}`,
        marieNo: `Marie_${i}`,
        IPI: `${randomNumber()}`,
        role: `User`,
        affiliation: `Affi ${randomNumber()}`,
        contact: [
          {
            CONTACT_NAME: `Contact Holder ${randomNumber()}`,
            EMAIL: `Marie ${randomNumber()}`,
            WEBSITE: `Affi ${randomNumber()}`,
          },
        ],
      },
      {
        name: `Holder ${randomNumber()}`,
        marieNo: `Marie_${i}`,
        IPI: `${randomNumber()}`,
        role: `User`,
        affiliation: `Affi ${randomNumber()}`,
        contact: [
          {
            CONTACT_NAME: `Contact Holder ${randomNumber()}`,
            EMAIL: `Marie ${randomNumber()}`,
            WEBSITE: `Affi ${randomNumber()}`,
          },
        ],
      },
      {
        name: `Holder ${randomNumber()}`,
        marieNo: `Marie_${i}`,
        IPI: `${randomNumber()}`,
        role: `User`,
        affiliation: `Affi ${randomNumber()}`,
        contact: [
          {
            CONTACT_NAME: `Contact Holder ${randomNumber()}`,
            EMAIL: `Marie ${randomNumber()}`,
            WEBSITE: `Affi ${randomNumber()}`,
          },
        ],
      },
    ],
  });
}

console.log("records", records);

let contactTableDef = {
  id: "contactTabletView",
  field: "contact",
  isChild: true,
  // height: '100px',
  navigation: {
    recordPerPage: -1,
  },
  isHidden: true,
  columnDefs: [
    {
      headerName: { en: "Contact Name", fr: "Contact Name" },
      field: "CONTACT_NAME",
      width: "350px",
    },
    {
      headerName: { en: "Email", fr: "Email" },
      field: "EMAIL",
      width: "300px",
    },
    {
      headerName: { en: "WEBSITE", fr: "Affiliation" },
      field: "WEBSITE",
      width: "400px",
    },
  ],
};

let shareholderTableDef = {
  id: "shareholderTabletView",
  field: "shareholders",
  isChild: true,
  // height: '100px',
  navigation: {
    recordPerPage: -1,
  },
  isHidden: true,
  columnDefs: [
    {
      headerName: { en: "Shareholder Name", fr: "Shareholder Name" },
      field: "name",
      width: "350px",
    },
    {
      headerName: { en: "Role", fr: "Role" },
      field: "role",
      width: "100px",
    },
    {
      headerName: { en: "Affiliation", fr: "Affiliation" },
      field: "affiliation",
      width: "100px",
    },
    {
      headerName: { en: "IPI #", fr: "IPI #" },
      field: "IPI",
      width: "200px",
    },
    {
      headerName: { en: "Type", fr: "Type" },
      field: "shAffiliation",
      width: "150px",
      cellRenderer: renderShareholderType,
    },
  ],
  childTableDef: contactTableDef,
};

let tableDef = {
  id: "repertoireTabletView",
  height: "700px",
  navigation: {
    // RowModelType: 'server-side',
    RowModelType: "client-side",
    onNavigationClick: navigateToPage,
    recordPerPage: 20,
    maxNumberOfPageButton: 5,
  },
  columnDefs: [
    {
      headerName: { en: "Title", fr: "Title" },
      field: "title",
      width: "350px",
    },
    {
      headerName: { en: "Work No.", fr: "Work No." },
      field: "workNo",
      width: "100px",
    },
    {
      headerName: { en: "ISWC", fr: "ISWC" },
      field: "ISWC",
      width: "100px",
    },
    {
      headerName: { en: "Shareholder Name(s)", fr: "Shareholder Name(s)" },
      field: "shareholderName",
      width: "200px",
      cellRenderer: renderCommaDelimitedNames,
    },
    {
      headerName: { en: "Performer Name", fr: "Performer Name" },
      field: "shAffiliation",
      width: "150px",
      cellRenderer: renderCommaDelimitedNames,
    },
  ],
  childTableDef: shareholderTableDef,
};

spa.buildResponsiveTabletView(
  "repertoireTabletViewContainer",
  tableDef,
  gen.pageLanguage,
  records,
);

function accordion(accordionId) {
  var headers = document.querySelectorAll("#" + accordionId + " .header");

  for (var i = 0; i < headers.length; i++) {
    headers[i].addEventListener("click", function () {
      var parentClassName = this.parentNode.parentNode.parentNode.parentNode.id;
      console.log("parentClassName", parentClassName);

      if (this.parentNode.classList.contains("current-item")) {
        clearAll(parentClassName);
      } else {
        clearAll(parentClassName);

        this.closest(".item").classList.add("current-item");

        var sectionHeight = document.querySelectorAll(
          "#" + parentClassName + " .current-item .body-text",
        )[0].offsetHeight;

        document
          .querySelectorAll("#" + parentClassName + " .current-item .body")[0]
          .setAttribute("style", "height: " + sectionHeight + "px");
      }
    });

    /**
     * function: clearAll
     */
    var clearAll = function (selector) {
      var currentlyDisplayed = document.querySelectorAll(
        "#" + selector + " .current-item",
      );

      var currentSection = document.querySelectorAll(
        "#" + selector + " .current-item .body",
      )[0];

      for (var e = 0; e < currentlyDisplayed.length; e++) {
        currentlyDisplayed[e].classList.remove("current-item");

        currentSection.setAttribute("style", "height: 0px");
      }
    };

    /**
     * function: resizeAccordion
     */
    var resizeAccordion = function () {
      var accordions = document.getElementsByClassName("accordion");

      for (var a = 0; a < accordions.length; a++) {
        var newHeight = document.querySelectorAll(
          ".accordion .current-item .body-text",
        )[a].offsetHeight;

        document
          .querySelectorAll(".accordion .current-item .body")
          [a].setAttribute("style", "height: " + newHeight + "px");
      }
    };
    resizeAccordion();
    window.onresize = resizeAccordion;
  }
}
