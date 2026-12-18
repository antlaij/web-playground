/**
 * Version: 1.067
 *
 * Please copy following dependencies to the <header> of your page
 * For: CSS
    <link rel="stylesheet" type="text/css" href="/css/pub_style.css">
 *
 * For: javascript
    <script type="text/javascript" src="/js/rxjs.umd.min.js"></script>
 *
 */

import * as gen from "./general-services.js";

const {
  fromEvent,
  map,
  debounceTime,
  switchMap,
  filter,
  mergeMap,
  pipe,
  distinctUntilChanged,
  tap,
} = rxjs;
const hiddenClass = "invisible";
const collapseClass = "collapse-below";
const hideClass = "hide";
const visuallyHiddenClass = "height-0-trans";
const collapseElementClass = visuallyHiddenClass;
const tableViewPrefix = "tablet-view";

let toggleClass = (element, className) => {
  element.classList.toggle(className);
};

let toggleCollapseClassByEvent = (evt) => {
  toggleClass(evt.target, collapseClass);
};

let addHiddenClassById = (elementId) => {
  let targetEle = document.getElementById(elementId);
  targetEle.classList.add(hiddenClass);
};

let removeHiddenClassById = (elementId) => {
  let targetEle = document.getElementById(elementId);
  targetEle.classList.remove(hiddenClass);
};

let showDropdownLoading = (formFieldSettings) => {
  return tap((data) => {
    switchDropdownToLoadingMode(formFieldSettings);
    removeHiddenClassById(`${formFieldSettings.id}Opt`);
  });
};

// Close the dropdown when user pressed Excape
let onDropdownKeyup = (dropdownId, evt) => {
  if (evt.code === "Escape") {
    addHiddenClassById(dropdownId);
  }
};

let textboxValidationPipe = () => {
  return pipe(
    // Return textbox value
    map((event) => event.target.value),
    /**
     * validate the search terms
     * Search term is not empty and length > 1
     */
    filter((searhTerms) => searhTerms !== "" && searhTerms.length > 1),
  );
};

let autoCompletePipe = (formFieldSettings) => {
  return pipe(
    debounceTime(300),
    textboxValidationPipe(),
    distinctUntilChanged(),
    showDropdownLoading(formFieldSettings),
  );
};

/**
 * Get Column setting for grid-template-columns from config
 */
let getGridColumnSetting = (columnDefs) => {
  return columnDefs.reduce((acc, col) => {
    acc += " " + col.width;
    return acc;
  }, "");
};

/**
 * Setup Textbox with autocomplete dropdown
 */
let setupTextboxAutocomplete = (formFieldSettings, lang) => {
  createInputDropdown(formFieldSettings, lang);

  const creatorFocusEvent$ = fromEvent(
    document.getElementById(formFieldSettings.id),
    "focus",
  );
  const creatorFocusoutEvent$ = fromEvent(
    document.getElementById(formFieldSettings.id),
    "focusout",
  );
  const creatorKeyUpEvent$ = fromEvent(
    document.getElementById(formFieldSettings.id),
    "keyup",
  );
  const creatorSuggestionApi$ = (searhTerms) =>
    rxjs.fetch
      .fromFetch(
        formFieldSettings.requestUrl.replace("%searchTerm%", searhTerms),
      )
      .pipe(mergeMap((response) => response.json()));

  //map to string with given event timestamp
  const onCreatorChange$ = creatorKeyUpEvent$.pipe(
    autoCompletePipe(formFieldSettings),
    // Make api call
    switchMap(creatorSuggestionApi$),
    // get data from response
    map((response) => response.data),
  );

  creatorFocusoutEvent$.pipe(debounceTime(100)).subscribe((event) => {
    console.log("creatorFocusoutEvent$ - (event)", event);
    if (!document.activeElement.classList.contains("dd-opt-item")) {
      addHiddenClassById(`${formFieldSettings.id}Opt`);
    }
  });

  creatorFocusEvent$.pipe(textboxValidationPipe()).subscribe((event) => {
    console.log("creatorFocusEvent$ - (event)", event);
    removeHiddenClassById(`${formFieldSettings.id}Opt`);
  });

  onCreatorChange$.subscribe((suggestions) => {
    formFieldSettings.dropdownOption.selections = suggestions;
    populateDropdown(formFieldSettings, suggestions);
    removeHiddenClassById(`${formFieldSettings.id}Opt`);
  });
};

/**==================================================
    || Dropdown list for textbox input
     ==================================================*/

/**
 * Create dropdown list for textbox input
 */
let createInputDropdown = (config, lang) => {
  let dropdownId = `${config.id}Opt`;
  let hideDropdownFn = () => {
    addHiddenClassById(dropdownId);
  };

  // Add input auto complete dropdown container
  let targetInput = document.getElementById(config.id);
  let dropdownContainer = document.createElement("div");
  dropdownContainer.classList.add("dd-opt-textbox", hiddenClass);
  dropdownContainer.id = dropdownId;
  dropdownContainer.onkeyup = onDropdownKeyup.bind(this, dropdownId);
  // Add element next to the input
  targetInput.parentNode.insertBefore(
    dropdownContainer,
    targetInput.nextSibling,
  );

  let columnWidths = getGridColumnSetting(config.dropdownOption.columnDefs);

  // Add header for dropdown
  let headerContainer = document.createElement("div");
  headerContainer.style.cssText = `grid-template-columns: ${columnWidths} 16px;`;
  headerContainer.classList.add("dd-opt-header");
  headerContainer.id = `${config.id}OptHeader`;
  dropdownContainer.appendChild(headerContainer);

  config.dropdownOption.columnDefs.forEach((col) => {
    let columnHeader = document.createElement("span");
    columnHeader.innerText = col.headerName[lang];
    headerContainer.appendChild(columnHeader);
  });

  // Add close button to the dropdown
  let closeButtonEle = document.createElement("span");
  closeButtonEle.innerText = "X";
  headerContainer.classList.add("clickable");
  headerContainer.onclick = hideDropdownFn;
  headerContainer.appendChild(closeButtonEle);

  // Add container for suggestions
  let optionsContainer = document.createElement("div");
  optionsContainer.classList.add("dd-opt-item-container");
  optionsContainer.id = `${config.id}Opts`;
  dropdownContainer.appendChild(optionsContainer);
};

/**
 * Populate dropdown option
 */
let populateDropdown = (config, suggestions) => {
  if (!suggestions) return;

  let hideDropdownFn = () => {
    addHiddenClassById(`${config.id}Opt`);
  };

  let columnWidths = getGridColumnSetting(config.dropdownOption.columnDefs);
  let opts = document.getElementById(`${config.id}Opts`);

  opts.innerHTML = "";
  const dataRowDf = new DocumentFragment();
  suggestions.forEach((suggestion) => {
    // Create option row
    let rowEle = document.createElement("A");
    rowEle.style.cssText = `grid-template-columns: ${columnWidths};`;
    rowEle.classList.add("dd-opt-item");
    rowEle.setAttribute("aria-label", "Autocomplete Option");
    rowEle.setAttribute("href", "javascript:void(0)");
    rowEle.onclick = config.dropdownOption.callback.fn.bind(
      this,
      config.dropdownOption.callback.arg,
      suggestion,
      hideDropdownFn,
    );

    config.dropdownOption.columnDefs.forEach((col) => {
      let dataEle = document.createElement("span");
      if (col.field) {
        dataEle.innerText = suggestion[col.field];
      }
      rowEle.appendChild(dataEle);
    });

    dataRowDf.append(rowEle);
  });
  opts.appendChild(dataRowDf);
};

/**
 * Switch the dropdown list to loading indicator
 */
let switchDropdownToLoadingMode = (config) => {
  let opts = document.getElementById(`${config.id}Opts`);
  opts.innerHTML = "";

  // Create loading indicator DIV
  let divRow = document.createElement("div");
  let loadingImg = document.createElement("img");
  loadingImg.style.height = `80px`;
  loadingImg.src = "/images/spin.gif";
  loadingImg.alt = "loading indicator";
  divRow.appendChild(loadingImg);
  opts.appendChild(divRow);
};

/**==================================================
    || Responsive Table view
     ==================================================*/

/**
 * Build Responsive Table view and attach to an element
 */
let buildResponsiveTabletView = (
  elementId,
  tableDef,
  pageLanguage,
  data,
  currentPage = 1,
) => {
  let repertoireTabletViewContainer = document.getElementById(elementId);
  repertoireTabletViewContainer.innerHTML = "";
  repertoireTabletViewContainer.appendChild(
    createResponsiveTabletView(tableDef, pageLanguage, data, currentPage),
  );
};

/**
 * Check if Navigationconfig is in Server Side renderring mode or not
 * @param {*} config
 * @returns boolean
 */
let isServerSideRowModel = (config) => {
  return config.navigation.RowModelType === "server-side";
};

/**
 * Create Responsive Table view
 *
 * @returns {HTMLElement} Returns Full Table view HTMLElement.
 */
let createResponsiveTabletView = (config, lang, dataset, currentPage = 1) => {
  let dropdownId = `${config.id}TableContainer`;

  // Add input auto complete dropdown container
  let tabletViewContainer = document.createElement("div");
  if (config.height) tabletViewContainer.style.height = config.height;
  tabletViewContainer.classList.add(`${tableViewPrefix}-container`);
  tabletViewContainer.id = dropdownId;

  tabletViewContainer.appendChild(
    createTableNavigation(config, lang, dataset, currentPage),
  );
  tabletViewContainer.appendChild(
    createDesktopTabletView(config, lang, dataset, currentPage),
  );
  tabletViewContainer.appendChild(
    createMobileTabletView(config, lang, dataset, currentPage),
  );

  return tabletViewContainer;
};

/**
 * Create Table navigation
 */
let createTableNavigation = (config, lang, dataset, currentPage = 1) => {
  // Calculate Showing record and page number
  let totalRecords = config.navigation.totalRecords || dataset.length;
  let startRecord = currentPage;
  let endRecord = config.navigation.recordPerPage;
  let numberOfFullPage = Math.floor(
    totalRecords / config.navigation.recordPerPage,
  );
  let remainningRecords = totalRecords % config.navigation.recordPerPage;
  let totalNumberOfPage =
    remainningRecords > 0 ? numberOfFullPage + 1 : numberOfFullPage;
  let startPageNumber = 1;
  let endPageNumber = config.navigation.maxNumberOfPageButton;
  let pageGrouop =
    Math.floor(currentPage / config.navigation.maxNumberOfPageButton) + 1;
  let totalPageGrouop =
    Math.floor(totalNumberOfPage / config.navigation.maxNumberOfPageButton) + 1;

  // Calculate Start and End record number for display
  if (currentPage > 1) {
    startRecord = (currentPage - 1) * config.navigation.recordPerPage;
    endRecord = startRecord + config.navigation.recordPerPage;
    startRecord += 1;
    if (totalRecords < endRecord) {
      endRecord = totalRecords;
    }
  }

  startPageNumber = 1;
  if (pageGrouop > 1) {
    startPageNumber =
      (pageGrouop - 1) * config.navigation.maxNumberOfPageButton + 1;
    endPageNumber = config.navigation.maxNumberOfPageButton * pageGrouop;
  }

  // Calculate ending page number
  if (endPageNumber > totalNumberOfPage) {
    endPageNumber = totalNumberOfPage;
  }

  console.log("totalNumberOfPage", totalNumberOfPage);
  console.log("remainningRecords", remainningRecords);
  console.log("startRecord", startRecord);
  console.log("endRecord", endRecord);
  console.log("startPageNumber", startPageNumber);
  console.log("endPageNumber", endPageNumber);
  console.log("currentPage", currentPage);
  console.log("totalPageGrouop", totalPageGrouop);
  console.log("pageGrouop", pageGrouop);

  // Create loading indicator DIV
  let divRow = document.createElement("div");
  divRow.id = `${config.id}-pagination-bar`;
  divRow.classList.add(
    `${tableViewPrefix}-nav-ctrl`,
    "flex-row-space-between",
    "sticky-top",
  );

  let descriptionEle = document.createElement("span");
  descriptionEle.innerText =
    lang === gen.languages.FR
      ? `Afficher ${startRecord} - ${endRecord} de ${totalRecords}`
      : `Showing ${startRecord} - ${endRecord} of ${totalRecords}`;

  let ulEle = document.createElement("ul");
  ulEle.classList.add(`${tableViewPrefix}-nav`);

  let firstPageEle = document.createElement("a");
  firstPageEle.setAttribute("href", "javascript:void(0)");
  firstPageEle.setAttribute("aria-label", `Previous page set`);
  firstPageEle.innerText = lang === gen.languages.FR ? "PREMIER" : "FIRST";
  firstPageEle.onclick = (evt) => {
    if (isServerSideRowModel(config)) {
      config.navigation.onNavigationClick(1);
      return;
    }
    buildResponsiveTabletView(
      "repertoireTabletViewContainer",
      config,
      lang,
      dataset,
      1,
    );
  };
  if (currentPage !== 1) {
    ulEle.appendChild(firstPageEle);
  }

  let previousPageSetEle = document.createElement("a");
  previousPageSetEle.setAttribute("href", "javascript:void(0)");
  previousPageSetEle.setAttribute("aria-label", `Previous page set`);
  // previousPageSetEle.innerHTML = '&Lang;';
  previousPageSetEle.innerText =
    lang === gen.languages.FR ? "PRÉCÉDENT" : "PREVIOUS";
  previousPageSetEle.onclick = (evt) => {
    if (isServerSideRowModel(config)) {
      config.navigation.onNavigationClick(
        startPageNumber - config.navigation.maxNumberOfPageButton,
      );
      return;
    }
    buildResponsiveTabletView(
      "repertoireTabletViewContainer",
      config,
      lang,
      dataset,
      startPageNumber - config.navigation.maxNumberOfPageButton,
    );
  };
  if (pageGrouop !== 1) {
    ulEle.appendChild(previousPageSetEle);
  }

  for (let i = startPageNumber; i <= endPageNumber; i++) {
    let liEle = document.createElement("li");
    if (currentPage !== i) {
      let anchorEle = document.createElement("a");
      anchorEle.setAttribute("href", "javascript:void(0)");
      anchorEle.classList.add(`navigate`);
      anchorEle.setAttribute("aria-label", `navigate to page ${i}`);
      anchorEle.innerText = i;
      anchorEle.onclick = (evt) => {
        console.log("evt", evt);
        if (isServerSideRowModel(config)) {
          config.navigation.onNavigationClick(i);
          return;
        }
        buildResponsiveTabletView(
          "repertoireTabletViewContainer",
          config,
          lang,
          dataset,
          i,
        );
      };
      liEle.appendChild(anchorEle);
    } else {
      liEle.appendChild(document.createTextNode(i));
    }
    ulEle.appendChild(liEle);
  }

  let nextPageSetEle = document.createElement("a");
  nextPageSetEle.setAttribute("href", "javascript:void(0)");
  nextPageSetEle.setAttribute("aria-label", `Next page set`);
  nextPageSetEle.innerText = lang === gen.languages.FR ? "ÉCÉDENT" : "NEXT";
  nextPageSetEle.onclick = (evt) => {
    if (isServerSideRowModel(config)) {
      config.navigation.onNavigationClick(endPageNumber + 1);
      return;
    }
    buildResponsiveTabletView(
      "repertoireTabletViewContainer",
      config,
      lang,
      dataset,
      endPageNumber + 1,
    );
  };
  if (pageGrouop < totalPageGrouop) {
    ulEle.appendChild(nextPageSetEle);
  }

  let lastPageEle = document.createElement("a");
  lastPageEle.setAttribute("href", "javascript:void(0)");
  lastPageEle.setAttribute("aria-label", `Next page set`);
  // lastPageEle.innerHTML = '&Rang;';
  lastPageEle.innerText = lang === gen.languages.FR ? "DERNIER" : "LAST";
  lastPageEle.onclick = (evt) => {
    if (isServerSideRowModel(config)) {
      config.navigation.onNavigationClick(totalNumberOfPage);
      return;
    }
    buildResponsiveTabletView(
      "repertoireTabletViewContainer",
      config,
      lang,
      dataset,
      totalNumberOfPage,
    );
  };
  if (currentPage != totalNumberOfPage) {
    ulEle.appendChild(lastPageEle);
  }

  divRow.appendChild(descriptionEle);
  divRow.appendChild(ulEle);

  return divRow;
};

/**
 * Create Table navigation
 */
let createTableNavigationButton = (config, lang, dataset, currentPage = 1) => {
  // Create loading indicator DIV
  let divRow = document.createElement("div");
  divRow.id = `${config.id}-pagination-bar`;
  divRow.classList.add(`${tableViewPrefix}-nav-ctrl`);
  let ulEle = document.createElement("ul");
  ulEle.classList.add(`${tableViewPrefix}-nav`);
  let numberOfPage = Math.floor(
    dataset.length / config.navigation.recordPerPage,
  );
  let previousPageSetEle = document.createElement("a");
  previousPageSetEle.setAttribute("href", "javascript:void(0)");
  previousPageSetEle.setAttribute("aria-label", `Previous page set`);
  previousPageSetEle.innerHTML = "&Lang;";
  ulEle.appendChild(previousPageSetEle);
  for (
    let i = 1,
      limit =
        config.navigation.maxNumberOfPageButton < numberOfPage
          ? config.navigation.maxNumberOfPageButton
          : numberOfPage;
    i <= limit;
    i++
  ) {
    let liEle = document.createElement("li");
    if (currentPage !== i) {
      let anchorEle = document.createElement("a");
      anchorEle.setAttribute("href", "javascript:void(0)");
      anchorEle.classList.add(`navigate`);
      anchorEle.setAttribute("aria-label", `navigate to page ${i}`);
      anchorEle.innerText = i;
      anchorEle.onclick = (evt) => {
        console.log("evt", evt);
        if (isServerSideRowModel(config)) {
          config.navigation.onNavigationClick(i);
          return;
        }
        buildResponsiveTabletView(
          "repertoireTabletViewContainer",
          config,
          lang,
          dataset,
          i,
        );
      };
      liEle.appendChild(anchorEle);
    } else {
      liEle.appendChild(document.createTextNode(i));
    }
    ulEle.appendChild(liEle);
  }
  let nextPageSetEle = document.createElement("a");
  nextPageSetEle.setAttribute("href", "javascript:void(0)");
  nextPageSetEle.setAttribute("aria-label", `Next page set`);
  nextPageSetEle.innerHTML = "&Rang;";
  ulEle.appendChild(nextPageSetEle);
  divRow.appendChild(ulEle);

  return divRow;
};

/**
 * Create Desktop Table view
 *
 * @returns {HTMLElement} Returns Full Table view HTMLElement.
 */
let createMobileTabletView = (config, lang, dataset, currentPage = 1) => {
  let dropdownId = `${config.id}MobileTableContainer`;

  // Add input auto complete dropdown container
  let tabletViewContainer = document.createElement("div");
  if (config.height) tabletViewContainer.style.height = config.height;
  tabletViewContainer.classList.add(`${tableViewPrefix}-mobile-container`);
  tabletViewContainer.id = dropdownId;

  // Add container for suggestions
  let datarowContainer = document.createElement("div");
  datarowContainer.classList.add(`${tableViewPrefix}-item-container`);
  datarowContainer.id = `${config.id}MobileDataRows`;
  tabletViewContainer.appendChild(datarowContainer);

  datarowContainer.appendChild(
    generateMobileTableRows(config, lang, dataset, currentPage),
  );
  return tabletViewContainer;
};

/**
 * Populate Table Rows for Mobile view
 * @returns {HTMLElement} Returns A list of Table row HTMLElement.
 */
let generateMobileTableRows = (config, lang, dataset, currentPage = 1) => {
  if (!dataset) return;

  const dataRowDf = new DocumentFragment();
  dataset.forEach((data) => {
    // Create row
    let rowEle = document.createElement("div");
    rowEle.style.cssText = `grid-template-columns: 1.5fr 3fr`;
    rowEle.classList.add(`${tableViewPrefix}-mobile-item`);

    config.columnDefs.forEach((col) => {
      let labelEle = document.createElement("span");
      labelEle.classList.add(`${tableViewPrefix}-row-label`);
      if (col.headerName) {
        labelEle.innerText = col.headerName[lang];
      }
      rowEle.appendChild(labelEle);
      let dataEle = document.createElement("span");
      if (col.field) {
        dataEle.innerText = data[col.field] || "";
      }
      rowEle.appendChild(dataEle);
    });

    if (config.childTableDef && data[config.childTableDef.field]?.length > 0) {
      let expandIconEle = document.createElement("div");
      expandIconEle.innerHTML = `&#10094;`;
      expandIconEle.classList.add("expand-below");
      expandIconEle.onclick = (evt) => {
        toggleCollapseClassByEvent(evt);
        toggleClass(evt.target.nextElementSibling, hideClass);
      };
      rowEle.appendChild(expandIconEle);

      let childRowEle = document.createElement("div");
      childRowEle.classList.add(`${tableViewPrefix}-mobile-item`, hideClass);
      let childTable = childRowEle.appendChild(
        createMobileTabletView(
          config.childTableDef,
          lang,
          data[config.childTableDef.field],
          currentPage,
        ),
      );
      childRowEle.appendChild(childTable);
      if (config.childTableDef.isHidden) {
        // childRowEle.classList.add(collapseElementClass);
      }
      rowEle.appendChild(childRowEle);
    }
    dataRowDf.append(rowEle);
  });

  return dataRowDf;
};

/**
 * Create Desktop Table view
 *
 * @returns {HTMLElement} Returns Full Table view HTMLElement.
 */
let createDesktopTabletView = (config, lang, dataset, currentPage = 1) => {
  let dropdownId = `${config.id}DesktopTableContainer`;

  // Add input auto complete dropdown container
  let tabletViewContainer = document.createElement("div");
  if (config.height) tabletViewContainer.style.height = config.height;
  tabletViewContainer.classList.add(`${tableViewPrefix}-desktop-container`);
  tabletViewContainer.id = dropdownId;

  let columnWidths = getGridColumnSetting(config.columnDefs);

  // Add header to Table
  let headerContainer = document.createElement("div");
  headerContainer.style.cssText = `grid-template-columns: ${columnWidths}`;
  if (config.isChild) {
    headerContainer.classList.add(`${tableViewPrefix}-header`);
  } else {
    headerContainer.classList.add(`${tableViewPrefix}-header`, "sticky-top-30");
  }
  headerContainer.id = `${config.id}OptHeader`;
  tabletViewContainer.appendChild(headerContainer);

  config.columnDefs.forEach((col) => {
    let columnHeader = document.createElement("span");
    columnHeader.innerText = col.headerName[lang];
    headerContainer.appendChild(columnHeader);
  });

  // Add container for data rows
  let datarowContainer = document.createElement("ul");
  datarowContainer.classList.add(`${tableViewPrefix}-item-container`);
  datarowContainer.id = `${config.id}DesktopDataRows`;
  tabletViewContainer.appendChild(datarowContainer);

  datarowContainer.appendChild(
    generateTableRows(config, lang, dataset, currentPage),
  );
  return tabletViewContainer;
};

/**
 * Populate Table Rows
 * @returns {HTMLElement} Returns A list of Table row HTMLElement.
 */
let generateTableRows = (config, lang, dataset, currentPage = 1) => {
  if (!dataset) return;

  let columnWidths = getGridColumnSetting(config.columnDefs);
  const dataRowDf = new DocumentFragment();
  dataset
    .filter(
      (data, index) =>
        config.navigation.recordPerPage === -1 ||
        isServerSideRowModel(config) ||
        (index >= config.navigation.recordPerPage * (currentPage - 1) &&
          index < config.navigation.recordPerPage * currentPage),
    )
    .forEach((data) => {
      // Create row
      let rowEle = document.createElement("li");
      rowEle.classList.add(`${tableViewPrefix}-item`);
      let dataContainer = document.createElement("div");
      dataContainer.style.cssText = `grid-template-columns: ${columnWidths};`;

      config.columnDefs.forEach((col, idx) => {
        let dataEle = document.createElement("span");
        if (col.field) {
          if (
            idx === 0 &&
            config.childTableDef &&
            data[config.childTableDef.field]?.length > 0
          ) {
            let expandIconEle = document.createElement("span");
            expandIconEle.innerHTML = `&#10094;`;
            // expandIconEle.innerHTML = `&#43;`;
            expandIconEle.classList.add("expand-below");
            expandIconEle.onclick = (evt) => {
              toggleCollapseClassByEvent(evt);
              // Set child height for expand with animation
              let grandparentElement =
                evt.target.parentElement.parentElement.parentElement
                  .parentElement.parentElement.parentElement;
              let SiblingElement =
                evt.target.parentElement.parentElement.nextElementSibling;
              let parentHeigh = grandparentElement.style.height;
              let childHeight = SiblingElement.firstChild.offsetHeight;
              SiblingElement.style.height = `${childHeight}px`;
              if (
                SiblingElement.classList.contains(collapseElementClass) &&
                parentHeigh !== ""
              ) {
                let originalHeight = grandparentElement.style.height.replace(
                  "px",
                  "",
                );
                grandparentElement.style.height = `${+originalHeight + childHeight}px`;
              }
              toggleClass(SiblingElement, collapseElementClass);
              if (SiblingElement.classList.contains(collapseElementClass)) {
                if (parentHeigh !== "") {
                  let originalHeight = grandparentElement.style.height.replace(
                    "px",
                    "",
                  );
                  grandparentElement.style.height = `${+originalHeight - childHeight}px`;
                }
                SiblingElement.style.height = "0";
              }
            };
            dataEle.appendChild(expandIconEle);
          }
          dataEle.appendChild(
            data[col.field] && col.cellRenderer
              ? customRenderCall(col.cellRenderer.bind(this, data[col.field]))
              : document.createTextNode(`${data[col.field] || ""}`),
          );
        }
        dataContainer.appendChild(dataEle);
        rowEle.appendChild(dataContainer);
      });
      if (
        config.childTableDef &&
        data[config.childTableDef.field]?.length > 0
      ) {
        let childRowEle = document.createElement("div");
        childRowEle.classList.add(`${tableViewPrefix}-item`);
        let childTable = childRowEle.appendChild(
          createDesktopTabletView(
            config.childTableDef,
            lang,
            data[config.childTableDef.field],
            currentPage,
          ),
        );
        childRowEle.appendChild(childTable);
        if (config.childTableDef.isHidden) {
          childRowEle.classList.add(collapseElementClass);
        }
        rowEle.appendChild(childRowEle);
      }
      dataRowDf.append(rowEle);
    });

  return dataRowDf;
};

/**
 * Call Custom renderring
 */
let customRenderCall = (callbackFunction) => {
  let callbackReturn = callbackFunction();
  if (typeof callbackReturn === "string") {
    return document.createTextNode(callbackReturn);
  } else if (typeof callbackReturn === "object" && callbackReturn.nodeType) {
    switch (callbackReturn.nodeType) {
      case Node.ELEMENT_NODE:
        return callbackReturn;
      default:
        return document.createTextNode("no");
    }
  } else {
    return document.createTextNode("no");
  }
};

export { buildResponsiveTabletView };
