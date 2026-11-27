// =========================================
// DATALENS EXCEL ANALYZER
// =========================================


// =========================================
// DOM ELEMENTS
// =========================================

const excelFileInput =
    document.getElementById("excelFileInput");

const excelUploadButton =
    document.getElementById("excelUploadButton");

const excelUploadArea =
    document.getElementById("excelUploadArea");

const excelFileInfo =
    document.getElementById("excelFileInfo");

const excelFileName =
    document.getElementById("excelFileName");

const excelFileStatus =
    document.getElementById("excelFileStatus");

const excelErrorMessage =
    document.getElementById("excelErrorMessage");

const excelAnalysisArea =
    document.getElementById("excelAnalysisArea");

const excelTotalRows =
    document.getElementById("excelTotalRows");

const excelTotalColumns =
    document.getElementById("excelTotalColumns");

const excelNumericColumns =
    document.getElementById("excelNumericColumns");

const excelMissingValues =
    document.getElementById("excelMissingValues");

const excelTableHead =
    document.getElementById("excelTableHead");

const excelTableBody =
    document.getElementById("excelTableBody");

const excelPreviewInfo =
    document.getElementById("excelPreviewInfo");

const excelSheetName =
    document.getElementById("excelSheetName");


// =========================================
// SHEET SELECTOR
// =========================================

const sheetSelectorCard =
    document.getElementById("sheetSelectorCard");

const sheetSelector =
    document.getElementById("sheetSelector");


// =========================================
// DETAILED STATISTICS
// =========================================

const excelStatisticsTableBody =
    document.getElementById(
        "excelStatisticsTableBody"
    );


// =========================================
// AUTOMATIC INSIGHTS
// =========================================

const excelInsightsSection =
    document.getElementById(
        "excelInsightsSection"
    );

const excelInsightsGrid =
    document.getElementById(
        "excelInsightsGrid"
    );


// =========================================
// CHART ELEMENTS
// =========================================

const excelChartsSection =
    document.getElementById(
        "excelChartsSection"
    );

const excelChartColumnSelector =
    document.getElementById(
        "excelChartColumnSelector"
    );

const excelChartTypeSelector =
    document.getElementById(
        "excelChartTypeSelector"
    );

const excelChartTitle =
    document.getElementById(
        "excelChartTitle"
    );

const excelDataChart =
    document.getElementById(
        "excelDataChart"
    );


// =========================================
// EXISTING CHART DOWNLOAD BUTTONS
// =========================================

const downloadExcelChartBtn =
    document.getElementById(
        "downloadExcelChartBtn"
    );

const downloadExcelChartPDFBtn =
    document.getElementById(
        "downloadExcelChartPDFBtn"
    );


// =========================================
// DATA VARIABLES
// =========================================

let currentWorkbook = null;

let currentExcelData = [];

let currentExcelHeaders = [];

let currentExcelNumericColumns = [];

let currentExcelChart = null;

let currentExcelSheetName = "";


// =========================================
// INITIAL DISPLAY
// =========================================

if (sheetSelectorCard) {

    sheetSelectorCard.style.display =
        "none";

}

if (excelAnalysisArea) {

    excelAnalysisArea.style.display =
        "none";

}

if (excelInsightsSection) {

    excelInsightsSection.style.display =
        "none";

}

if (excelChartsSection) {

    excelChartsSection.style.display =
        "none";

}

if (excelFileInfo) {

    excelFileInfo.style.display =
        "none";

}

if (excelErrorMessage) {

    excelErrorMessage.style.display =
        "none";

}


// =========================================
// UPLOAD BUTTON
// =========================================

if (
    excelUploadButton &&
    excelFileInput
) {

    excelUploadButton.addEventListener(
        "click",
        function () {

            excelFileInput.click();

        }
    );

}


// =========================================
// FILE INPUT
// =========================================

if (excelFileInput) {

    excelFileInput.addEventListener(
        "change",
        function () {

            if (
                this.files &&
                this.files.length > 0
            ) {

                const selectedFile = this.files[0];
                handleExcelFile(selectedFile);
                this.value = "";
            }

        }
    );

}


// =========================================
// DRAG & DROP
// =========================================

if (excelUploadArea) {

    excelUploadArea.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();

            excelUploadArea.classList.add(
                "drag-over"
            );

        }
    );


    excelUploadArea.addEventListener(
        "dragleave",
        function () {

            excelUploadArea.classList.remove(
                "drag-over"
            );

        }
    );


    excelUploadArea.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();

            excelUploadArea.classList.remove(
                "drag-over"
            );


            const files =
                event.dataTransfer.files;


            if (
                files &&
                files.length > 0
            ) {

                handleExcelFile(
                    files[0]
                );

            }

        }
    );

}


// =========================================
// HANDLE EXCEL FILE
// =========================================

function handleExcelFile(file) {

    clearExcelError();


    if (!file) {
        return;
    }

    clearExcelAnalysisState();
    currentWorkbook = null;
    if (sheetSelectorCard) sheetSelectorCard.style.display = "none";
    if (sheetSelector) sheetSelector.textContent = "";

    const MAX_EXCEL_FILE_SIZE = 50 * 1024 * 1024;
    if (file.size > MAX_EXCEL_FILE_SIZE) {
        showExcelError("This workbook is larger than the 50 MB limit. Please choose a smaller file.");
        if (excelFileStatus) excelFileStatus.textContent = "File too large";
        return;
    }


    const fileName =
        file.name.toLowerCase();


    // =====================================
    // VALIDATE FILE
    // =====================================

    if (
        !fileName.endsWith(".xlsx") &&
        !fileName.endsWith(".xls")
    ) {

        showExcelError(
            "Please select a valid Excel file (.xls or .xlsx)."
        );

        return;

    }


    // =====================================
    // FILE INFORMATION
    // =====================================

    if (excelFileInfo) {

        excelFileInfo.style.display =
            "flex";

    }


    if (excelFileName) {

        excelFileName.textContent =
            file.name;

    }


    if (excelFileStatus) {

        excelFileStatus.textContent =
            "Analyzing...";

    }


    // =====================================
    // CHECK SHEETJS
    // =====================================

    if (
        typeof XLSX === "undefined"
    ) {

        showExcelError(
            "Excel analyzer library could not be loaded. Please refresh the page."
        );


        if (excelFileStatus) {

            excelFileStatus.textContent =
                "Error";

        }

        return;

    }


    // =====================================
    // READ FILE
    // =====================================

    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            try {

                const data =
                    new Uint8Array(
                        event.target.result
                    );


                currentWorkbook =
                    XLSX.read(
                        data,
                        {
                            type: "array",
                            cellDates: true
                        }
                    );


                if (
                    !currentWorkbook.SheetNames ||
                    currentWorkbook.SheetNames.length === 0
                ) {

                    showExcelError(
                        "No worksheets were found in this Excel file."
                    );

                    return;

                }


                populateSheetSelector();


                analyzeExcelSheet(
                    currentWorkbook.SheetNames[0]
                );


                if (excelFileStatus) {

                    excelFileStatus.textContent =
                        "Analyzed";

                }

            } catch (error) {

                console.error(
                    "Excel analysis error:",
                    error
                );


                showExcelError(
                    "Unable to analyze this Excel file."
                );


                if (excelFileStatus) {

                    excelFileStatus.textContent =
                        "Error";

                }

            }

        };


    reader.onerror =
        function () {

            showExcelError(
                "Unable to read the Excel file."
            );


            if (excelFileStatus) {

                excelFileStatus.textContent =
                    "Error";

            }

        };


    reader.readAsArrayBuffer(file);

}


// =========================================
// POPULATE SHEET SELECTOR
// =========================================

function populateSheetSelector() {

    if (
        !sheetSelector ||
        !currentWorkbook
    ) {

        return;

    }


    sheetSelector.innerHTML =
        "";


    currentWorkbook.SheetNames.forEach(
        function (sheetName) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                sheetName;


            option.textContent =
                sheetName;


            sheetSelector.appendChild(
                option
            );

        }
    );


    if (sheetSelectorCard) {

        sheetSelectorCard.style.display =
            "block";

    }


    sheetSelector.onchange =
        function () {

            analyzeExcelSheet(
                this.value
            );

        };

}


// =========================================
// ANALYZE WORKSHEET
// =========================================

function analyzeExcelSheet(
    sheetName
) {

    if (
        !currentWorkbook ||
        !sheetName
    ) {

        return;

    }


    const worksheet =
        currentWorkbook.Sheets[
            sheetName
        ];


    if (!worksheet) {
        clearExcelAnalysisState();
        showExcelError(
            "The selected worksheet could not be found."
        );

        return;

    }


    currentExcelSheetName =
        sheetName;


    const rawData =
        XLSX.utils.sheet_to_json(
            worksheet,
            {
                header: 1,
                defval: "",
                raw: true
            }
        );


    if (
        !rawData ||
        rawData.length === 0
    ) {
        clearExcelAnalysisState();
        showExcelError(
            "This worksheet does not contain any data."
        );

        return;

    }


    const cleanedData =
        cleanExcelRows(
            rawData
        );


    if (
        cleanedData.length === 0
    ) {
        clearExcelAnalysisState();
        showExcelError(
            "No usable data was found in this worksheet."
        );

        return;

    }


    const maximumColumnCount = cleanedData.reduce(
        (maximum, row) => Math.max(maximum, row.length),
        0
    );

    currentExcelHeaders = createHeaders(cleanedData[0]);
    while (currentExcelHeaders.length < maximumColumnCount) {
        currentExcelHeaders.push(`Column ${currentExcelHeaders.length + 1}`);
    }

    currentExcelData = normalizeRows(
        cleanedData.slice(1),
        currentExcelHeaders.length
    );


    currentExcelData =
        currentExcelData.filter(
            function (row) {

                return row.some(
                    function (value) {

                        return (
                            value !== null &&
                            value !== undefined &&
                            String(value).trim() !== ""
                        );

                    }
                );

            }
        );


    clearExcelError();


    calculateExcelOverview();

    createExcelTable();

    createExcelDetailedStatistics();

    createExcelAutomaticInsights();

    createExcelChartSelector();

    createExcelDataDownloadControls();


    if (excelAnalysisArea) {

        excelAnalysisArea.style.display =
            "block";

    }


    if (excelChartsSection) {

        excelChartsSection.style.display =
            "block";

    }


    if (excelSheetName) {

        excelSheetName.textContent =
            `Worksheet: ${sheetName}`;

    }

}


// =========================================
// CLEAN ROWS
// =========================================

function cleanExcelRows(rows) {

    return rows.filter(
        function (row) {

            return (
                Array.isArray(row) &&
                row.some(
                    function (value) {

                        return (
                            value !== null &&
                            value !== undefined &&
                            String(value).trim() !== ""
                        );

                    }
                )
            );

        }
    );

}


// =========================================
// CREATE HEADERS
// =========================================

function createHeaders(
    headerRow
) {

    const usedNames = {};


    return headerRow.map(
        function (header, index) {

            let name =
                String(
                    header ?? ""
                ).trim();


            if (!name) {

                name =
                    `Column ${index + 1}`;

            }


            if (
                usedNames[name]
            ) {

                usedNames[name]++;


                name =
                    `${name} ${usedNames[name]}`;

            } else {

                usedNames[name] = 1;

            }


            return name;

        }
    );

}


// =========================================
// NORMALIZE ROWS
// =========================================

function normalizeRows(
    rows,
    columnCount
) {

    return rows.map(
        function (row) {

            const normalized = [];


            for (
                let i = 0;
                i < columnCount;
                i++
            ) {

                normalized.push(
                    row[i] !== undefined
                        ? row[i]
                        : ""
                );

            }


            return normalized;

        }
    );

}


// =========================================
// OVERVIEW
// =========================================

function calculateExcelOverview() {

    const rowCount =
        currentExcelData.length;


    const columnCount =
        currentExcelHeaders.length;


    currentExcelNumericColumns =
        [];


    let missingCount = 0;


    for (
        let columnIndex = 0;
        columnIndex < columnCount;
        columnIndex++
    ) {

        let numericCount = 0;

        let nonEmptyCount = 0;


        currentExcelData.forEach(
            function (row) {

                const value =
                    row[columnIndex];


                if (
                    value === null ||
                    value === undefined ||
                    String(value).trim() === ""
                ) {

                    missingCount++;

                    return;

                }


                nonEmptyCount++;


                if (
                    isNumericExcelValue(
                        value
                    )
                ) {

                    numericCount++;

                }

            }
        );


        if (
            nonEmptyCount > 0 &&
            numericCount / nonEmptyCount >= 0.8
        ) {

            currentExcelNumericColumns.push(
                columnIndex
            );

        }

    }


    if (excelTotalRows) {

        excelTotalRows.textContent =
            rowCount;

    }


    if (excelTotalColumns) {

        excelTotalColumns.textContent =
            columnCount;

    }


    if (excelNumericColumns) {

        excelNumericColumns.textContent =
            currentExcelNumericColumns.length;

    }


    if (excelMissingValues) {

        excelMissingValues.textContent =
            missingCount;

    }

}


// =========================================
// CREATE DATA PREVIEW TABLE
// =========================================

function createExcelTable() {

    if (
        !excelTableHead ||
        !excelTableBody
    ) {

        return;

    }


    excelTableHead.innerHTML =
        "";

    excelTableBody.innerHTML =
        "";


    const headerRow =
        document.createElement("tr");


    currentExcelHeaders.forEach(
        function (header) {

            const th =
                document.createElement("th");


            th.textContent =
                header;


            headerRow.appendChild(
                th
            );

        }
    );


    excelTableHead.appendChild(
        headerRow
    );


    const previewRows =
        currentExcelData.slice(
            0,
            10
        );


    previewRows.forEach(
        function (row) {

            const tr =
                document.createElement("tr");


            currentExcelHeaders.forEach(
                function (_, index) {

                    const td =
                        document.createElement(
                            "td"
                        );


                    td.textContent =
                        formatExcelValue(
                            row[index]
                        );


                    tr.appendChild(
                        td
                    );

                }
            );


            excelTableBody.appendChild(
                tr
            );

        }
    );


    if (excelPreviewInfo) {

        excelPreviewInfo.textContent =
            `Showing ${previewRows.length} of ${currentExcelData.length} rows`;

    }

}


// =========================================
// DETAILED STATISTICS
// =========================================

function createExcelDetailedStatistics() {

    if (
        !excelStatisticsTableBody
    ) {

        return;

    }


    excelStatisticsTableBody.innerHTML =
        "";


    if (
        currentExcelNumericColumns.length === 0
    ) {

        const tr =
            document.createElement("tr");


        const td =
            document.createElement("td");


        td.colSpan =
            6;


        td.textContent =
            "No numeric columns were detected in this worksheet.";


        tr.appendChild(
            td
        );


        excelStatisticsTableBody.appendChild(
            tr
        );


        return;

    }


    currentExcelNumericColumns.forEach(
        function (columnIndex) {

            const values =
                currentExcelData
                    .map(
                        function (row) {

                            return row[
                                columnIndex
                            ];

                        }
                    )
                    .filter(
                        function (value) {

                            return isNumericExcelValue(
                                value
                            );

                        }
                    )
                    .map(
                        function (value) {

                            return convertExcelNumber(
                                value
                            );

                        }
                    );


            if (
                values.length === 0
            ) {

                return;

            }


            const count =
                values.length;


            const total =
                values.reduce(
                    function (
                        sum,
                        value
                    ) {

                        return sum + value;

                    },
                    0
                );


            const average =
                total / count;


            let minimum = Infinity;
            let maximum = -Infinity;
            for (const value of values) {
                if (value < minimum) minimum = value;
                if (value > maximum) maximum = value;
            }


            const median =
                calculateExcelMedian(
                    values
                );


            const tr =
                document.createElement("tr");


            addExcelStatisticCell(
                tr,
                currentExcelHeaders[
                    columnIndex
                ]
            );


            addExcelStatisticCell(
                tr,
                count
            );


            addExcelStatisticCell(
                tr,
                formatExcelNumber(
                    average
                )
            );


            addExcelStatisticCell(
                tr,
                formatExcelNumber(
                    minimum
                )
            );


            addExcelStatisticCell(
                tr,
                formatExcelNumber(
                    maximum
                )
            );


            addExcelStatisticCell(
                tr,
                formatExcelNumber(
                    median
                )
            );


            excelStatisticsTableBody.appendChild(
                tr
            );

        }
    );

}


// =========================================
// STATISTICS CELL
// =========================================

function addExcelStatisticCell(
    row,
    value
) {

    const td =
        document.createElement(
            "td"
        );


    td.textContent =
        value;


    row.appendChild(
        td
    );

}


// =========================================
// MEDIAN
// =========================================

function calculateExcelMedian(
    values
) {

    const sorted =
        [...values].sort(
            function (a, b) {

                return a - b;

            }
        );


    const middle =
        Math.floor(
            sorted.length / 2
        );


    if (
        sorted.length % 2 === 0
    ) {

        return (
            sorted[middle - 1] +
            sorted[middle]
        ) / 2;

    }


    return sorted[middle];

}


// =========================================
// CHART SELECTOR
// =========================================

function createExcelChartSelector() {

    if (
        !excelChartColumnSelector
    ) {

        return;

    }


    excelChartColumnSelector.innerHTML =
        "";


    if (
        currentExcelNumericColumns.length === 0
    ) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            "";


        option.textContent =
            "No numeric columns";


        excelChartColumnSelector.appendChild(
            option
        );


        destroyExcelChart();

        return;

    }


    currentExcelNumericColumns.forEach(
        function (columnIndex) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                columnIndex;


            option.textContent =
                currentExcelHeaders[
                    columnIndex
                ];


            excelChartColumnSelector.appendChild(
                option
            );

        }
    );


    excelChartColumnSelector.onchange =
        function () {

            updateExcelChart(
                Number(
                    this.value
                )
            );

        };


    if (excelChartTypeSelector) {

        excelChartTypeSelector.onchange =
            function () {

                updateExcelChart(
                    Number(
                        excelChartColumnSelector.value
                    )
                );

            };

    }


    updateExcelChart(
        currentExcelNumericColumns[0]
    );

}


// =========================================
// UPDATE CHART
// =========================================

function updateExcelChart(
    columnIndex
) {

    if (
        typeof Chart === "undefined"
    ) {

        console.error(
            "Chart.js is not loaded."
        );

        return;

    }


    if (!excelDataChart) {

        return;

    }


    if (
        columnIndex === undefined ||
        columnIndex === null ||
        !currentExcelHeaders[columnIndex]
    ) {

        return;

    }


    const columnName =
        currentExcelHeaders[
            columnIndex
        ];


    const chartRows =
        currentExcelData.slice(
            0,
            20
        );


    const labels =
        chartRows.map(
            function (_, index) {

                return `Value ${index + 1}`;

            }
        );


    const values =
        chartRows.map(
            function (row) {

                return isNumericExcelValue(row[columnIndex])
                    ? convertExcelNumber(row[columnIndex])
                    : null;

            }
        );


    if (excelChartTitle) {

        excelChartTitle.textContent =
            `${columnName} Overview${currentExcelData.length > 20 ? " (first 20 rows)" : ""}`;

    }


    const selectedChartType =
        excelChartTypeSelector
            ? excelChartTypeSelector.value
            : "bar";


    destroyExcelChart();


    // =====================================
    // CHART COLORS
    // =====================================

    const chartBorderColor =
        "#2563EB";

    const chartBackgroundColor =
        "rgba(37, 99, 235, 0.18)";

    const chartGridColor =
        "rgba(148, 163, 184, 0.25)";

    const chartTextColor =
        "#475569";


    const pieColors = [

        "#2563EB",
        "#7C3AED",
        "#0891B2",
        "#059669",
        "#D97706",
        "#DB2777",
        "#4F46E5",
        "#0F766E",
        "#9333EA",
        "#EA580C",
        "#0284C7",
        "#65A30D",
        "#C026D3",
        "#CA8A04",
        "#DC2626",
        "#4F46E5",
        "#0D9488",
        "#7E22CE",
        "#0369A1",
        "#BE123C"

    ];


    // =====================================
    // COMMON OPTIONS
    // =====================================

    const commonOptions = {

        responsive: true,

        maintainAspectRatio: false,

        animation: {

            duration: 500

        },

        plugins: {

            legend: {

                display: true,

                labels: {

                    color:
                        chartTextColor,

                    font: {

                        size: 13,

                        weight: "600"

                    },

                    padding: 15

                }

            },

            tooltip: {

                enabled: true,

                titleColor:
                    "#0F172A",

                bodyColor:
                    "#334155",

                backgroundColor:
                    "rgba(255, 255, 255, 0.96)",

                borderColor:
                    "rgba(100, 116, 139, 0.30)",

                borderWidth:
                    1,

                padding:
                    10

            }

        }

    };


    // =====================================
    // BAR CHART
    // =====================================

    if (
        selectedChartType === "bar"
    ) {

        currentExcelChart =
            new Chart(
                excelDataChart,
                {

                    type: "bar",

                    data: {

                        labels: labels,

                        datasets: [

                            {

                                label:
                                    columnName,

                                data:
                                    values,

                                borderWidth:
                                    2,

                                borderRadius:
                                    6,

                                borderColor:
                                    chartBorderColor,

                                backgroundColor:
                                    chartBackgroundColor,

                                hoverBackgroundColor:
                                    "rgba(37, 99, 235, 0.30)"

                            }

                        ]

                    },

                    options: {

                        ...commonOptions,

                        scales: {

                            x: {

                                ticks: {

                                    color:
                                        chartTextColor,

                                    font: {

                                        size: 12,

                                        weight: "500"

                                    },

                                    maxRotation:
                                        0,

                                    minRotation:
                                        0

                                },

                                grid: {

                                    color:
                                        chartGridColor,

                                    lineWidth:
                                        1

                                }

                            },

                            y: {

                                beginAtZero:
                                    true,

                                ticks: {

                                    color:
                                        chartTextColor,

                                    font: {

                                        size: 12,

                                        weight: "500"

                                    }

                                },

                                grid: {

                                    color:
                                        chartGridColor,

                                    lineWidth:
                                        1

                                }

                            }

                        }

                    }

                }
            );

    }


    // =====================================
    // LINE CHART
    // =====================================

    else if (
        selectedChartType === "line"
    ) {

        currentExcelChart =
            new Chart(
                excelDataChart,
                {

                    type: "line",

                    data: {

                        labels: labels,

                        datasets: [

                            {

                                label:
                                    columnName,

                                data:
                                    values,

                                borderWidth:
                                    3,

                                borderColor:
                                    chartBorderColor,

                                backgroundColor:
                                    chartBackgroundColor,

                                fill:
                                    true,

                                tension:
                                    0.3,

                                pointRadius:
                                    4,

                                pointHoverRadius:
                                    6,

                                pointBackgroundColor:
                                    chartBorderColor,

                                pointBorderColor:
                                    "#FFFFFF",

                                pointBorderWidth:
                                    2

                            }

                        ]

                    },

                    options: {

                        ...commonOptions,

                        scales: {

                            x: {

                                ticks: {

                                    color:
                                        chartTextColor,

                                    font: {

                                        size: 12,

                                        weight: "500"

                                    },

                                    maxRotation:
                                        0,

                                    minRotation:
                                        0

                                },

                                grid: {

                                    color:
                                        chartGridColor,

                                    lineWidth:
                                        1

                                }

                            },

                            y: {

                                beginAtZero:
                                    true,

                                ticks: {

                                    color:
                                        chartTextColor,

                                    font: {

                                        size: 12,

                                        weight: "500"

                                    }

                                },

                                grid: {

                                    color:
                                        chartGridColor,

                                    lineWidth:
                                        1

                                }

                            }

                        }

                    }

                }
            );

    }


    // =====================================
    // PIE CHART
    // =====================================

    else if (
        selectedChartType === "pie"
    ) {

        currentExcelChart =
            new Chart(
                excelDataChart,
                {

                    type: "pie",

                    data: {

                        labels: labels,

                        datasets: [

                            {

                                label:
                                    columnName,

                                data:
                                    values,

                                backgroundColor:
                                    pieColors.slice(
                                        0,
                                        values.length
                                    ),

                                borderWidth:
                                    2,

                                borderColor:
                                    "#FFFFFF"

                            }

                        ]

                    },

                    options: {

                        ...commonOptions,

                        plugins: {

                            ...commonOptions.plugins,

                            legend: {

                                display: true,

                                position: "right",

                                labels: {

                                    color:
                                        chartTextColor,

                                    font: {

                                        size: 12,

                                        weight: "600"

                                    },

                                    padding: 12

                                }

                            }

                        }

                    }

                }
            );

    }

}


// =========================================
// DESTROY CHART
// =========================================

function destroyExcelChart() {

    if (currentExcelChart) {

        currentExcelChart.destroy();

        currentExcelChart =
            null;

    }

}


// =========================================
// CHART PNG DOWNLOAD
// =========================================

if (downloadExcelChartBtn) {

    downloadExcelChartBtn.addEventListener(
        "click",
        function () {

            if (!currentExcelChart) {

                showExcelError(
                    "Please create a chart before downloading."
                );

                return;

            }


            try {

                const link =
                    document.createElement("a");


                link.download =
                    `DataLens-${sanitizeFileName(currentExcelSheetName)}-chart.png`;


                link.href =
                    excelDataChart.toDataURL(
                        "image/png",
                        1
                    );


                link.click();

            } catch (error) {

                console.error(
                    "Chart PNG download error:",
                    error
                );

                showExcelError(
                    "Unable to download the chart as PNG."
                );

            }

        }
    );

}


// =========================================
// CHART PDF DOWNLOAD
// =========================================

if (downloadExcelChartPDFBtn) {

    downloadExcelChartPDFBtn.addEventListener(
        "click",
        function () {

            if (!currentExcelChart) {

                showExcelError(
                    "Please create a chart before downloading."
                );

                return;

            }


            if (
                !window.jspdf ||
                !window.jspdf.jsPDF
            ) {

                showExcelError(
                    "PDF library could not be loaded. Please refresh the page."
                );

                return;

            }


            try {

                const {
                    jsPDF
                } =
                    window.jspdf;


                const pdf =
                    new jsPDF(
                        "landscape",
                        "mm",
                        "a4"
                    );


                pdf.setFontSize(
                    18
                );


                pdf.text(
                    "DataLens - Excel Chart",
                    15,
                    18
                );


                pdf.setFontSize(
                    11
                );


                pdf.text(
                    `${currentExcelSheetName} | ${excelChartTitle ? excelChartTitle.textContent : "Chart"}`,
                    15,
                    27
                );


                const chartImage =
                    excelDataChart.toDataURL(
                        "image/png",
                        1
                    );


                pdf.addImage(
                    chartImage,
                    "PNG",
                    15,
                    35,
                    267,
                    145
                );


                pdf.save(
                    `DataLens-${sanitizeFileName(currentExcelSheetName)}-chart.pdf`
                );

            } catch (error) {

                console.error(
                    "Chart PDF download error:",
                    error
                );

                showExcelError(
                    "Unable to download the chart as PDF."
                );

            }

        }
    );

}


// =========================================
// CREATE DATA DOWNLOAD CONTROLS
// =========================================

function createExcelDataDownloadControls() {

    const previewCard =
        document.querySelector(
            ".data-preview-card"
        );


    if (!previewCard) {

        return;

    }


    let existingControls =
        document.getElementById(
            "excelDataDownloadControls"
        );


    if (existingControls) {

        existingControls.remove();

    }


    const controls =
        document.createElement(
            "div"
        );


    controls.id =
        "excelDataDownloadControls";

    controls.className =
        "data-download-actions";


    // =====================================
    // COPY DATA BUTTON
    // =====================================

    const copyButton =
        createDataActionButton(
            "Copy Data",
            "copyExcelDataBtn"
        );


    copyButton.addEventListener(
        "click",
        copyExcelData
    );


    // =====================================
    // CSV BUTTON
    // =====================================

    const csvButton =
        createDataActionButton(
            "Download CSV",
            "downloadExcelCSVBtn"
        );


    csvButton.addEventListener(
        "click",
        downloadExcelCSV
    );


    // =====================================
    // PDF BUTTON
    // =====================================

    const pdfButton =
        createDataActionButton(
            "Download PDF",
            "downloadExcelDataPDFBtn"
        );


    pdfButton.addEventListener(
        "click",
        downloadExcelDataPDF
    );


    controls.appendChild(
        copyButton
    );

    controls.appendChild(
        csvButton
    );

    controls.appendChild(
        pdfButton
    );


    const tableWrapper =
        previewCard.querySelector(
            ".table-wrapper"
        );


    if (tableWrapper) {

        previewCard.insertBefore(
            controls,
            tableWrapper
        );

    } else {

        previewCard.appendChild(
            controls
        );

    }

}


// =========================================
// CREATE DATA ACTION BUTTON
// =========================================

function createDataActionButton(
    text,
    id
) {

    const button =
        document.createElement(
            "button"
        );


    button.type =
        "button";


    button.id =
        id;


    button.className =
        "download-chart-btn data-action-btn";


    button.textContent =
        text;


    return button;

}


// =========================================
// COPY DATA
// =========================================

async function copyExcelData() {

    if (
        currentExcelData.length === 0
    ) {

        showExcelError(
            "There is no Excel data to copy."
        );

        return;

    }


    const dataText =
        createTabSeparatedExcelData();


    try {

        if (
            navigator.clipboard &&
            navigator.clipboard.writeText
        ) {

            await navigator.clipboard.writeText(
                dataText
            );

        } else {

            const textarea =
                document.createElement(
                    "textarea"
                );


            textarea.value =
                dataText;


            textarea.style.position =
                "fixed";

            textarea.style.left =
                "-9999px";


            document.body.appendChild(
                textarea
            );


            textarea.select();


            document.execCommand(
                "copy"
            );


            textarea.remove();

        }


        showTemporarySuccess(
            "Data copied successfully."
        );

    } catch (error) {

        console.error(
            "Copy data error:",
            error
        );

        showExcelError(
            "Unable to copy the Excel data."
        );

    }

}


// =========================================
// CREATE TAB-SEPARATED DATA
// =========================================

function createTabSeparatedExcelData() {

    const headerLine =
        currentExcelHeaders.join(
            "\t"
        );


    const dataLines =
        currentExcelData.map(
            function (row) {

                return row.map(
                    function (value) {

                        return formatExcelValue(
                            value
                        ).replace(
                            /\t/g,
                            " "
                        ).replace(
                            /\r?\n/g,
                            " "
                        );

                    }
                ).join("\t");

            }
        );


    return [
        headerLine,
        ...dataLines
    ].join("\n");

}


// =========================================
// DOWNLOAD CSV
// =========================================

function downloadExcelCSV() {

    if (
        currentExcelData.length === 0
    ) {

        showExcelError(
            "There is no Excel data to download."
        );

        return;

    }


    try {

        const rows = [

            currentExcelHeaders,

            ...currentExcelData

        ];


        const csvContent =
            rows.map(
                function (row) {

                    return row.map(
                        function (value) {

                            return escapeCSVValue(
                                formatExcelValue(value),
                                typeof value === "number"
                            );

                        }
                    ).join(",");

                }
            ).join("\r\n");


        const blob =
            new Blob(
                [
                    "\uFEFF" +
                    csvContent
                ],
                {
                    type:
                        "text/csv;charset=utf-8;"
                }
            );


        downloadBlob(
            blob,
            `DataLens-${sanitizeFileName(currentExcelSheetName)}.csv`
        );


        showTemporarySuccess(
            "CSV downloaded successfully."
        );

    } catch (error) {

        console.error(
            "CSV download error:",
            error
        );

        showExcelError(
            "Unable to download CSV."
        );

    }

}


// =========================================
// ESCAPE CSV VALUE
// =========================================

function escapeCSVValue(value, isNumericValue = false) {
    let text = String(value ?? "");

    // Keep true numeric cells (including negative numbers) numeric.
    // Prefix untrusted text beginning with spreadsheet formula operators.
    const looksLikePlainNumber = /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text.trim());
    if (!isNumericValue && !looksLikePlainNumber && /^[\s\u0000-\u001F]*[=+@-]/.test(text)) {
        text = "'" + text;
    }

    if (text.includes(",") || text.includes('"') || text.includes("\n") || text.includes("\r")) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

// =========================================
// DOWNLOAD DATA PDF
// =========================================

function downloadExcelDataPDF() {

    if (
        currentExcelData.length === 0
    ) {

        showExcelError(
            "There is no Excel data to download."
        );

        return;

    }


    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {

        showExcelError(
            "PDF library could not be loaded. Please refresh the page."
        );

        return;

    }


    try {

        const {
            jsPDF
        } =
            window.jspdf;


        const pdf =
            new jsPDF(
                "landscape",
                "mm",
                "a4"
            );


        pdf.setFont(
            "helvetica",
            "bold"
        );


        pdf.setFontSize(
            17
        );


        pdf.text(
            "DataLens - Excel Data",
            14,
            15
        );


        pdf.setFont(
            "helvetica",
            "normal"
        );


        pdf.setFontSize(
            10
        );


        pdf.text(
            `Worksheet: ${currentExcelSheetName}`,
            14,
            22
        );


        pdf.text(
            `Rows: ${currentExcelData.length} | Columns: ${currentExcelHeaders.length}`,
            14,
            28
        );


        const pageWidth =
            pdf.internal.pageSize.getWidth();


        const pageHeight =
            pdf.internal.pageSize.getHeight();


        const margin =
            10;


        const usableWidth =
            pageWidth -
            margin * 2;


        const columnCount =
            currentExcelHeaders.length;


        const columnWidth =
            usableWidth /
            Math.max(
                columnCount,
                1
            );


        const headerHeight =
            8;


        const rowHeight =
            7;


        let y =
            35;


        let currentPage =
            1;


        function drawPDFHeader() {

            pdf.setFillColor(
                37,
                99,
                235
            );


            pdf.rect(
                margin,
                y,
                usableWidth,
                headerHeight,
                "F"
            );


            pdf.setTextColor(
                255,
                255,
                255
            );


            pdf.setFontSize(
                7
            );


            currentExcelHeaders.forEach(
                function (
                    header,
                    index
                ) {

                    const x =
                        margin +
                        index *
                        columnWidth +
                        2;


                    const text =
                        truncatePDFText(
                            String(
                                header
                            ),
                            columnWidth
                        );


                    pdf.text(
                        text,
                        x,
                        y + 5
                    );

                }
            );


            pdf.setTextColor(
                30,
                41,
                59
            );


            y +=
                headerHeight;

        }


        drawPDFHeader();


        currentExcelData.forEach(
            function (
                row,
                rowIndex
            ) {

                if (
                    y +
                    rowHeight >
                    pageHeight -
                    margin
                ) {

                    pdf.addPage();

                    currentPage++;

                    y =
                        margin;

                    drawPDFHeader();

                }


                if (
                    rowIndex % 2 === 0
                ) {

                    pdf.setFillColor(
                        248,
                        250,
                        252
                    );


                    pdf.rect(
                        margin,
                        y,
                        usableWidth,
                        rowHeight,
                        "F"
                    );

                }


                pdf.setFontSize(
                    6.5
                );


                currentExcelHeaders.forEach(
                    function (
                        _,
                        index
                    ) {

                        const x =
                            margin +
                            index *
                            columnWidth +
                            2;


                        const text =
                            truncatePDFText(
                                formatExcelValue(
                                    row[index]
                                ),
                                columnWidth
                            );


                        pdf.text(
                            text,
                            x,
                            y + 4.8
                        );

                    }
                );


                y +=
                    rowHeight;

            }
        );


        pdf.save(
            `DataLens-${sanitizeFileName(currentExcelSheetName)}-data.pdf`
        );


        showTemporarySuccess(
            "PDF downloaded successfully."
        );

    } catch (error) {

        console.error(
            "Data PDF download error:",
            error
        );

        showExcelError(
            "Unable to download Excel data as PDF."
        );

    }

}


// =========================================
// TRUNCATE PDF TEXT
// =========================================

function truncatePDFText(
    text,
    width
) {

    const maxCharacters =
        Math.max(
            8,
            Math.floor(
                width / 2
            )
        );


    if (
        text.length <= maxCharacters
    ) {

        return text;

    }


    return (
        text.substring(
            0,
            maxCharacters - 3
        ) +
        "..."
    );

}


// =========================================
// DOWNLOAD BLOB
// =========================================

function downloadBlob(
    blob,
    fileName
) {

    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    link.download =
        fileName;


    document.body.appendChild(
        link
    );


    link.click();


    link.remove();


    setTimeout(
        function () {

            URL.revokeObjectURL(
                url
            );

        },
        1000
    );

}


// =========================================
// TEMPORARY SUCCESS MESSAGE
// =========================================

function showTemporarySuccess(
    message
) {

    if (!excelFileStatus) {

        return;

    }


    const oldText =
        excelFileStatus.textContent;


    excelFileStatus.textContent =
        message;


    excelFileStatus.style.color =
        "#059669";


    setTimeout(
        function () {

            excelFileStatus.textContent =
                oldText;

            excelFileStatus.style.color =
                "";

        },
        2500
    );

}


// =========================================
// AUTOMATIC DATA INSIGHTS
// =========================================

function createExcelAutomaticInsights() {

    if (!excelInsightsGrid) {

        return;

    }


    excelInsightsGrid.innerHTML =
        "";


    if (
        currentExcelData.length === 0 ||
        currentExcelHeaders.length === 0
    ) {

        return;

    }


    createExcelInsightCard(
        "01",
        "Total Records",
        `Your worksheet contains <span class="insight-highlight">${currentExcelData.length}</span> data records.`
    );


    createExcelInsightCard(
        "02",
        "Total Columns",
        `The worksheet contains <span class="insight-highlight">${currentExcelHeaders.length}</span> columns.`
    );


    createExcelInsightCard(
        "03",
        "Numeric Columns",
        `DataLens detected <span class="insight-highlight">${currentExcelNumericColumns.length}</span> numeric columns suitable for statistical analysis and charts.`
    );


    let missingValues =
        0;


    currentExcelData.forEach(
        function (row) {

            row.forEach(
                function (value) {

                    if (
                        value === null ||
                        value === undefined ||
                        String(value).trim() === ""
                    ) {

                        missingValues++;

                    }

                }
            );

        }
    );


    if (
        missingValues === 0
    ) {

        createExcelInsightCard(
            "04",
            "Data Completeness",
            `No missing values were detected. <span class="insight-highlight">All cells contain data.</span>`
        );

    } else {

        createExcelInsightCard(
            "04",
            "Missing Values",
            `DataLens found <span class="insight-highlight">${missingValues}</span> missing values in the worksheet.`
        );

    }


    if (
        currentExcelNumericColumns.length > 0
    ) {

        let highestAverage =
            null;

        let lowestAverage =
            null;


        currentExcelNumericColumns.forEach(
            function (columnIndex) {

                const values =
                    currentExcelData
                        .map(
                            function (row) {

                                return row[
                                    columnIndex
                                ];

                            }
                        )
                        .filter(
                            function (value) {

                                return isNumericExcelValue(
                                    value
                                );

                            }
                        )
                        .map(
                            function (value) {

                                return convertExcelNumber(
                                    value
                                );

                            }
                        );


                if (
                    values.length === 0
                ) {

                    return;

                }


                const total =
                    values.reduce(
                        function (
                            sum,
                            value
                        ) {

                            return sum + value;

                        },
                        0
                    );


                const average =
                    total /
                    values.length;


                const columnInfo = {

                    name:
                        currentExcelHeaders[
                            columnIndex
                        ],

                    average:
                        average

                };


                if (
                    highestAverage === null ||
                    average >
                    highestAverage.average
                ) {

                    highestAverage =
                        columnInfo;

                }


                if (
                    lowestAverage === null ||
                    average <
                    lowestAverage.average
                ) {

                    lowestAverage =
                        columnInfo;

                }

            }
        );


        if (highestAverage) {

            createExcelInsightCard(
                "05",
                "Highest Average",
                `<span class="insight-highlight">${highestAverage.name}</span> has the highest average value of <span class="insight-highlight">${formatExcelNumber(highestAverage.average)}</span>.`
            );

        }


        if (lowestAverage) {

            createExcelInsightCard(
                "06",
                "Lowest Average",
                `<span class="insight-highlight">${lowestAverage.name}</span> has the lowest average value of <span class="insight-highlight">${formatExcelNumber(lowestAverage.average)}</span>.`
            );

        }

    }


    const totalCells =
        currentExcelData.length *
        currentExcelHeaders.length;


    if (
        totalCells > 0
    ) {

        const completeness =
            (
                (
                    totalCells -
                    missingValues
                ) /
                totalCells
            ) *
            100;


        createExcelInsightCard(
            "07",
            "Data Quality",
            `Overall data completeness is approximately <span class="insight-highlight">${completeness.toFixed(1)}%</span>.`
        );

    }


    if (excelInsightsSection) {

        excelInsightsSection.style.display =
            "block";

    }

}


function clearExcelAnalysisState() {
    currentExcelData = [];
    currentExcelHeaders = [];
    currentExcelNumericColumns = [];
    if (currentExcelChart) {
        currentExcelChart.destroy();
        currentExcelChart = null;
    }
    if (excelAnalysisArea) excelAnalysisArea.style.display = "none";
    if (excelInsightsSection) excelInsightsSection.style.display = "none";
    if (excelChartsSection) excelChartsSection.style.display = "none";
    if (excelTableHead) excelTableHead.textContent = "";
    if (excelTableBody) excelTableBody.textContent = "";
    if (excelStatisticsTableBody) excelStatisticsTableBody.textContent = "";
    if (excelInsightsGrid) excelInsightsGrid.textContent = "";
    if (excelChartColumnSelector) excelChartColumnSelector.textContent = "";
    if (excelSheetName) excelSheetName.textContent = "";
    currentExcelSheetName = "";
}

// =========================================
// CREATE INSIGHT CARD
// =========================================

function createExcelInsightCard(
    icon,
    title,
    message
) {

    if (!excelInsightsGrid) {

        return;

    }


    const card =
        document.createElement(
            "div"
        );


    card.className =
        "insight-card";


    const iconElement =
        document.createElement(
            "div"
        );


    iconElement.className =
        "insight-icon";


    iconElement.textContent =
        icon;


    const heading =
        document.createElement(
            "h3"
        );


    heading.textContent =
        title;


    const paragraph =
        document.createElement(
            "p"
        );


    const escapedMessage = String(message).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

    paragraph.innerHTML = escapedMessage
        .replace(/&lt;span class=&quot;insight-highlight&quot;&gt;/g, '<span class="insight-highlight">')
        .replace(/&lt;\/span&gt;/g, "</span>");


    card.appendChild(
        iconElement
    );


    card.appendChild(
        heading
    );


    card.appendChild(
        paragraph
    );


    excelInsightsGrid.appendChild(
        card
    );

}


// =========================================
// NUMERIC CHECK
// =========================================

function isNumericExcelValue(
    value
) {

    if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    ) {

        return false;

    }


    if (
        value instanceof Date
    ) {

        return false;

    }


    if (
        typeof value === "number"
    ) {

        return Number.isFinite(
            value
        );

    }


    const cleaned =
        String(value)
            .replace(/,/g, "")
            .trim();


    if (
        cleaned === ""
    ) {

        return false;

    }


    return (
        !isNaN(cleaned) &&
        isFinite(
            Number(cleaned)
        )
    );

}


// =========================================
// CONVERT TO NUMBER
// =========================================

function convertExcelNumber(
    value
) {

    if (
        typeof value === "number"
    ) {

        return Number.isFinite(
            value
        )
            ? value
            : 0;

    }


    const number =
        Number(
            String(value)
                .replace(/,/g, "")
                .trim()
        );


    return Number.isFinite(
        number
    )
        ? number
        : 0;

}


// =========================================
// FORMAT EXCEL VALUE
// =========================================

function formatExcelValue(
    value
) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return "";

    }


    if (
        value instanceof Date
    ) {

        return value.toLocaleDateString();

    }


    if (
        typeof value === "number"
    ) {

        return value.toLocaleString();

    }


    return String(value);

}


// =========================================
// FORMAT NUMBER
// =========================================

function formatExcelNumber(
    value
) {

    if (
        !Number.isFinite(value)
    ) {

        return "0";

    }


    return Number(
        value.toFixed(2)
    ).toLocaleString();

}


// =========================================
// SANITIZE FILE NAME
// =========================================

function sanitizeFileName(
    name
) {

    return String(
        name || "excel-data"
    )
        .replace(
            /[<>:"/\\|?*]+/g,
            "-"
        )
        .replace(
            /\s+/g,
            "-"
        )
        .substring(
            0,
            80
        );

}


// =========================================
// SHOW ERROR
// =========================================

function showExcelError(
    message
) {

    if (!excelErrorMessage) {

        console.error(
            message
        );

        return;

    }


    excelErrorMessage.textContent =
        message;


    excelErrorMessage.style.display =
        "block";

}


// =========================================
// CLEAR ERROR
// =========================================

function clearExcelError() {

    if (!excelErrorMessage) {

        return;

    }


    excelErrorMessage.textContent =
        "";


    excelErrorMessage.style.display =
        "none";

}