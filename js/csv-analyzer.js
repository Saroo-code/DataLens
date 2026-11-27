// =========================================
// DATALENS CSV ANALYZER
// FINAL VERSION
// =========================================


// =========================================
// DOM ELEMENTS
// =========================================

const csvFileInput =
    document.getElementById("csvFileInput");

const csvUploadButton =
    document.getElementById("csvUploadButton");

const csvUploadArea =
    document.getElementById("csvUploadArea");

const csvFileInfo =
    document.getElementById("csvFileInfo");

const csvFileName =
    document.getElementById("csvFileName");

const csvFileStatus =
    document.getElementById("csvFileStatus");

const csvErrorMessage =
    document.getElementById("csvErrorMessage");

const analysisArea =
    document.getElementById("analysisArea");

const totalRows =
    document.getElementById("totalRows");

const totalColumns =
    document.getElementById("totalColumns");

const numericColumns =
    document.getElementById("numericColumns");

const missingValues =
    document.getElementById("missingValues");

const tableHead =
    document.getElementById("tableHead");

const tableBody =
    document.getElementById("tableBody");

const previewInfo =
    document.getElementById("previewInfo");

const statisticsTableBody =
    document.getElementById("statisticsTableBody");

const chartColumnSelector =
    document.getElementById("chartColumnSelector");

const chartTypeSelector =
    document.getElementById("chartTypeSelector");

const chartTitle =
    document.getElementById("chartTitle");

const csvDataChart =
    document.getElementById("csvDataChart");

const downloadChartButton =
    document.getElementById("downloadChartButton");

const csvInsightsSection =
    document.getElementById("csvInsightsSection");

const csvInsightsGrid =
    document.getElementById("csvInsightsGrid");


// =========================================
// DATA VARIABLES
// =========================================

let currentCSVData = [];

let currentHeaders = [];

let currentChart = null;


// =========================================
// UPLOAD BUTTON
// =========================================

if (csvUploadButton && csvFileInput) {

    csvUploadButton.addEventListener(
        "click",
        function () {

            csvFileInput.click();

        }
    );

}


// =========================================
// FILE INPUT
// =========================================

if (csvFileInput) {

    csvFileInput.addEventListener(
        "change",
        function () {

            if (
                this.files &&
                this.files.length > 0
            ) {

                handleCSVFile(
                    this.files[0]
                );

            }

            // Allow selecting the same file again
            this.value = "";

        }
    );

}


// =========================================
// DRAG & DROP
// =========================================

if (csvUploadArea) {

    csvUploadArea.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();

            csvUploadArea.classList.add(
                "drag-active"
            );

        }
    );


    csvUploadArea.addEventListener(
        "dragleave",
        function () {

            csvUploadArea.classList.remove(
                "drag-active"
            );

        }
    );


    csvUploadArea.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();

            csvUploadArea.classList.remove(
                "drag-active"
            );

            const files =
                event.dataTransfer.files;

            if (
                files &&
                files.length > 0
            ) {

                handleCSVFile(
                    files[0]
                );

            }

        }
    );

}


// =========================================
// HANDLE CSV FILE
// =========================================

function handleCSVFile(file) {

    clearError();

    if (!file) {
        return;
    }


    // =====================================
    // RESET OLD ANALYSIS
    // =====================================

    resetAnalysis();


    // =====================================
    // CHECK FILE EXTENSION
    // =====================================

    const fileName =
        String(file.name || "")
            .toLowerCase();


    if (
        !fileName.endsWith(".csv")
    ) {

        showError(
            "Please select a valid CSV file."
        );

        if (csvFileStatus) {
            csvFileStatus.textContent =
                "Invalid file";
        }

        return;

    }


    // =====================================
    // CHECK FILE SIZE
    // =====================================

    if (file.size === 0) {

        showError(
            "The selected CSV file is empty."
        );

        if (csvFileStatus) {
            csvFileStatus.textContent =
                "Empty file";
        }

        return;

    }


    const MAX_CSV_FILE_SIZE = 25 * 1024 * 1024;
    if (file.size > MAX_CSV_FILE_SIZE) {
        showError("This CSV file is larger than the 25 MB limit. Please choose a smaller file.");
        if (csvFileStatus) csvFileStatus.textContent = "File too large";
        return;
    }

    // =====================================
    // SHOW FILE INFORMATION
    // =====================================

    if (csvFileInfo) {

        csvFileInfo.style.display =
            "flex";

    }


    if (csvFileName) {

        csvFileName.textContent =
            file.name;

    }


    if (csvFileStatus) {

        csvFileStatus.textContent =
            "Analyzing...";

    }


    // =====================================
    // READ FILE
    // =====================================

    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            try {

                const csvText =
                    event.target.result;


                if (
                    typeof csvText !== "string" ||
                    csvText.trim() === ""
                ) {

                    throw new Error(
                        "Empty CSV content."
                    );

                }


                // =================================
                // PARSE CSV
                // =================================

                const parsedData =
                    parseCSV(csvText);


                if (
                    !parsedData ||
                    parsedData.length < 2
                ) {

                    throw new Error(
                        "CSV does not contain enough data."
                    );

                }


                // =================================
                // HEADERS
                // =================================

                const maximumColumnCount = parsedData.reduce(
                    (maximum, row) => Math.max(maximum, row.length),
                    0
                );
                currentHeaders =
                    parsedData[0].map(
                        function (header, index) {

                            const cleanHeader =
                                String(
                                    header ?? ""
                                ).trim();


                            return (
                                cleanHeader ||
                                `Column ${index + 1}`
                            );

                        }
                    );

                const headerOccurrences = new Map();
                currentHeaders = currentHeaders.map(header => {
                    const occurrence = (headerOccurrences.get(header) || 0) + 1;
                    headerOccurrences.set(header, occurrence);
                    return occurrence === 1 ? header : `${header} (${occurrence})`;
                });

                while (currentHeaders.length < maximumColumnCount) {
                    currentHeaders.push(`Column ${currentHeaders.length + 1}`);
                }

                const inconsistentRowCount = parsedData.slice(1).filter(row => row.length !== maximumColumnCount).length;


                // =================================
                // DATA ROWS
                // =================================

                currentCSVData =
                    parsedData
                        .slice(1)
                        .map(
                            function (row) {

                                return normalizeRow(
                                    row,
                                    currentHeaders.length
                                );

                            }
                        )
                        .filter(
                            function (row) {

                                return row.some(
                                    function (value) {

                                        return (
                                            String(
                                                value ?? ""
                                            ).trim() !== ""
                                        );

                                    }
                                );

                            }
                        );


                // =================================
                // CHECK USABLE DATA
                // =================================

                if (
                    currentCSVData.length === 0
                ) {

                    throw new Error(
                        "The CSV file does not contain any usable data rows."
                    );

                }


                // =================================
                // ANALYZE
                // =================================

                analyzeData(
                    currentHeaders,
                    currentCSVData
                );


                if (csvFileStatus) {
                    csvFileStatus.textContent = inconsistentRowCount
                        ? `Analyzed · ${inconsistentRowCount} uneven row(s) padded`
                        : "Analyzed";
                }


            } catch (error) {

                console.error(
                    "CSV analysis error:",
                    error
                );


                resetAnalysis();


                showError(
                    "Unable to analyze this CSV file. Please check that it contains valid CSV data."
                );


                if (csvFileStatus) {

                    csvFileStatus.textContent =
                        "Error";

                }

            }

        };


    reader.onerror =
        function () {

            resetAnalysis();


            showError(
                "Unable to read the CSV file."
            );


            if (csvFileStatus) {

                csvFileStatus.textContent =
                    "Error";

            }

        };


    reader.readAsText(file);

}


// =========================================
// NORMALIZE ROW
// =========================================

function normalizeRow(row, columnCount) {
    const normalized = [];
    const targetLength = Math.max(columnCount, row.length);
    for (let i = 0; i < targetLength; i++) {
        normalized.push(row[i] !== undefined ? String(row[i]).trim() : "");
    }
    return normalized;
}

// =========================================
// CSV PARSER
// =========================================

function detectCSVDelimiter(text) {
    const sample = String(text || "").replace(/^\uFEFF/, "").slice(0, 8192);
    const candidates = [",", ";", "\t"];
    const counts = candidates.map(delimiter => {
        let inQuotes = false;
        let count = 0;
        for (let i = 0; i < sample.length; i++) {
            const ch = sample[i];
            if (ch === '"') {
                if (inQuotes && sample[i + 1] === '"') i++;
                else inQuotes = !inQuotes;
            } else if (ch === delimiter && !inQuotes) {
                count++;
            } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
                break;
            }
        }
        return count;
    });
    const best = Math.max(...counts);
    return best > 0 ? candidates[counts.indexOf(best)] : ",";
}

function parseCSV(text, delimiter) {
    if (typeof text !== "string") throw new Error("CSV content must be text.");
    text = text.replace(/^\uFEFF/, "");
    delimiter = delimiter || detectCSVDelimiter(text);

    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;
    let justClosedQuote = false;

    for (let i = 0; i < text.length; i++) {
        const character = text[i];
        const nextCharacter = text[i + 1];

        if (character === '"') {
            if (insideQuotes && nextCharacter === '"') {
                value += '"';
                i++;
            } else if (insideQuotes) {
                insideQuotes = false;
                justClosedQuote = true;
            } else if (value.length === 0 || /^\s*$/.test(value)) {
                insideQuotes = true;
                value = "";
            } else {
                throw new Error("Malformed CSV: unexpected quote in an unquoted value.");
            }
            continue;
        }

        if (justClosedQuote && character !== delimiter && character !== "\r" && character !== "\n" && !/\s/.test(character)) {
            throw new Error("Malformed CSV: unexpected characters after a quoted value.");
        }
        if (character === delimiter && !insideQuotes) {
            row.push(value);
            value = "";
            justClosedQuote = false;
            continue;
        }
        if ((character === "\n" || character === "\r") && !insideQuotes) {
            if (character === "\r" && nextCharacter === "\n") i++;
            row.push(value);
            if (row.some(cell => String(cell).trim() !== "")) rows.push(row);
            row = [];
            value = "";
            justClosedQuote = false;
            continue;
        }

        if (justClosedQuote && /\s/.test(character)) continue;
        value += character;
    }

    if (insideQuotes) throw new Error("The CSV file contains an unfinished quoted value.");
    if (value !== "" || row.length > 0) {
        row.push(value);
        if (row.some(cell => String(cell).trim() !== "")) rows.push(row);
    }
    return rows;
}

function getNumericMinMax(values) {
    let minimum = Infinity;
    let maximum = -Infinity;
    for (const value of values) {
        if (!Number.isFinite(value)) continue;
        if (value < minimum) minimum = value;
        if (value > maximum) maximum = value;
    }
    return values.length ? { minimum, maximum } : { minimum: NaN, maximum: NaN };
}

// =========================================
// ANALYZE DATA
// =========================================

function analyzeData(
    headers,
    rows
) {

    if (!analysisArea) {
        return;
    }


    analysisArea.style.display =
        "block";


    const columnCount =
        headers.length;

    const rowCount =
        rows.length;


    // =====================================
    // NUMERIC COLUMNS
    // =====================================

    const numericColumnIndexes = [];


    headers.forEach(
        function (
            header,
            columnIndex
        ) {

            let numericCount = 0;

            let nonEmptyCount = 0;


            rows.forEach(
                function (row) {

                    const value =
                        row[columnIndex] !== undefined
                            ? String(
                                row[columnIndex]
                            ).trim()
                            : "";


                    if (
                        value !== ""
                    ) {

                        nonEmptyCount++;


                        if (
                            isNumericValue(
                                value
                            )
                        ) {

                            numericCount++;

                        }

                    }

                }
            );


            if (
                nonEmptyCount > 0 &&
                numericCount / nonEmptyCount >= 0.8
            ) {

                numericColumnIndexes.push(
                    columnIndex
                );

            }

        }
    );


    // =====================================
    // MISSING VALUES
    // =====================================

    let missingCount = 0;


    rows.forEach(
        function (row) {

            for (
                let i = 0;
                i < columnCount;
                i++
            ) {

                const value =
                    row[i] !== undefined
                        ? String(
                            row[i]
                        ).trim()
                        : "";


                if (
                    value === ""
                ) {

                    missingCount++;

                }

            }

        }
    );


    // =====================================
    // OVERVIEW CARDS
    // =====================================

    if (totalRows) {

        totalRows.textContent =
            rowCount;

    }


    if (totalColumns) {

        totalColumns.textContent =
            columnCount;

    }


    if (numericColumns) {

        numericColumns.textContent =
            numericColumnIndexes.length;

    }


    if (missingValues) {

        missingValues.textContent =
            missingCount;

    }


    // =====================================
    // DATA PREVIEW
    // =====================================

    createTable(
        headers,
        rows
    );


    // =====================================
    // DETAILED STATISTICS
    // =====================================

    createDetailedStatistics(
        headers,
        rows,
        numericColumnIndexes
    );


    // =====================================
    // CHART
    // =====================================

    createChartSelector(
        headers,
        rows,
        numericColumnIndexes
    );


    // =====================================
    // AUTOMATIC INSIGHTS
    // =====================================

    createCSVAutomaticInsights(
        headers,
        rows,
        numericColumnIndexes,
        missingCount
    );

}


// =========================================
// CREATE DATA PREVIEW TABLE
// =========================================

function createTable(
    headers,
    rows
) {

    if (
        !tableHead ||
        !tableBody
    ) {

        return;

    }


    tableHead.innerHTML =
        "";

    tableBody.innerHTML =
        "";


    // =====================================
    // HEADER
    // =====================================

    const headerRow =
        document.createElement("tr");


    headers.forEach(
        function (header) {

            const th =
                document.createElement("th");


            th.textContent =
                header || "Column";


            headerRow.appendChild(
                th
            );

        }
    );


    tableHead.appendChild(
        headerRow
    );


    // =====================================
    // FIRST 10 ROWS
    // =====================================

    const previewRows =
        rows.slice(
            0,
            10
        );


    previewRows.forEach(
        function (row) {

            const tr =
                document.createElement("tr");


            headers.forEach(
                function (_, index) {

                    const td =
                        document.createElement(
                            "td"
                        );


                    td.textContent =
                        row[index] !== undefined
                            ? row[index]
                            : "";


                    tr.appendChild(
                        td
                    );

                }
            );


            tableBody.appendChild(
                tr
            );

        }
    );


    if (previewInfo) {

        previewInfo.textContent =
            `Showing ${previewRows.length} of ${rows.length} rows`;

    }

}


// =========================================
// DETAILED STATISTICS
// =========================================

function createDetailedStatistics(
    headers,
    rows,
    numericColumnIndexes
) {

    if (
        !statisticsTableBody
    ) {

        return;

    }


    statisticsTableBody.innerHTML =
        "";


    if (
        numericColumnIndexes.length === 0
    ) {

        const tr =
            document.createElement("tr");


        const td =
            document.createElement("td");


        td.colSpan =
            6;

        td.className =
            "statistics-empty";


        td.textContent =
            "No numeric columns were detected in this CSV file.";


        tr.appendChild(
            td
        );


        statisticsTableBody.appendChild(
            tr
        );


        return;

    }


    numericColumnIndexes.forEach(
        function (columnIndex) {

            const header =
                headers[columnIndex];


            const values =
                getNumericValues(
                    rows,
                    columnIndex
                );


            if (
                values.length === 0
            ) {

                return;

            }


            const count =
                values.length;


            const sum =
                values.reduce(
                    function (
                        total,
                        value
                    ) {

                        return total + value;

                    },
                    0
                );


            const average =
                sum / count;


            const { minimum, maximum } = getNumericMinMax(values);


            const median =
                calculateMedian(
                    values
                );


            const tr =
                document.createElement("tr");


            addStatisticCell(
                tr,
                header
            );


            addStatisticCell(
                tr,
                count
            );


            addStatisticCell(
                tr,
                formatNumber(
                    average
                )
            );


            addStatisticCell(
                tr,
                formatNumber(
                    minimum
                )
            );


            addStatisticCell(
                tr,
                formatNumber(
                    maximum
                )
            );


            addStatisticCell(
                tr,
                formatNumber(
                    median
                )
            );


            statisticsTableBody.appendChild(
                tr
            );

        }
    );

}


// =========================================
// ADD STATISTIC CELL
// =========================================

function addStatisticCell(
    row,
    value
) {

    const td =
        document.createElement("td");


    td.textContent =
        value;


    row.appendChild(
        td
    );

}


// =========================================
// MEDIAN
// =========================================

function calculateMedian(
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
// GET NUMERIC VALUES
// =========================================

function getNumericValues(
    rows,
    columnIndex
) {

    return rows
        .map(
            function (row) {

                return row[columnIndex];

            }
        )
        .filter(
            function (value) {

                return (
                    value !== undefined &&
                    String(value).trim() !== "" &&
                    isNumericValue(value)
                );

            }
        )
        .map(
            function (value) {

                return Number(
                    String(value)
                        .replace(/,/g, "")
                        .trim()
                );

            }
        );

}


// =========================================
// CHART COLUMN SELECTOR
// =========================================

function createChartSelector(
    headers,
    rows,
    numericColumnIndexes
) {

    if (
        !chartColumnSelector
    ) {

        return;

    }


    chartColumnSelector.innerHTML =
        "";


    if (
        numericColumnIndexes.length === 0
    ) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            "";

        option.textContent =
            "No numeric columns";


        chartColumnSelector.appendChild(
            option
        );


        if (currentChart) {

            currentChart.destroy();

            currentChart =
                null;

        }


        if (chartTitle) {

            chartTitle.textContent =
                "No Numeric Data";

        }


        return;

    }


    // =====================================
    // COLUMN OPTIONS
    // =====================================

    numericColumnIndexes.forEach(
        function (columnIndex) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                columnIndex;


            option.textContent =
                headers[columnIndex];


            chartColumnSelector.appendChild(
                option
            );

        }
    );


    // =====================================
    // FIRST CHART
    // =====================================

    const firstColumn =
        numericColumnIndexes[0];


    chartColumnSelector.value =
        String(firstColumn);


    updateChart(
        firstColumn,
        headers,
        rows
    );


    // =====================================
    // COLUMN CHANGE
    // =====================================

    chartColumnSelector.onchange =
        function () {

            const selectedColumn =
                Number(
                    this.value
                );


            if (
                Number.isInteger(
                    selectedColumn
                )
            ) {

                updateChart(
                    selectedColumn,
                    headers,
                    rows
                );

            }

        };


    // =====================================
    // CHART TYPE CHANGE
    // =====================================

    if (chartTypeSelector) {

        chartTypeSelector.onchange =
            function () {

                const selectedColumn =
                    Number(
                        chartColumnSelector.value
                    );


                if (
                    Number.isInteger(
                        selectedColumn
                    )
                ) {

                    updateChart(
                        selectedColumn,
                        headers,
                        rows
                    );

                }

            };

    }

}


// =========================================
// UPDATE CHART
// =========================================

function updateChart(
    columnIndex,
    headers,
    rows
) {

    if (
        typeof Chart === "undefined" ||
        !csvDataChart
    ) {

        console.error(
            "Chart.js was not loaded."
        );

        return;

    }


    if (
        columnIndex < 0 ||
        columnIndex >= headers.length
    ) {

        return;

    }


    const columnName =
        headers[columnIndex];


    // =====================================
    // FIRST 20 ROWS
    // =====================================

    const chartRows =
        rows.slice(
            0,
            20
        );


    const labels =
        chartRows.map(
            function (_, index) {

                return `Row ${index + 1}`;

            }
        );


    const values =
        chartRows.map(
            function (row) {

                const value =
                    row[columnIndex];


                if (
                    value === undefined ||
                    String(value).trim() === ""
                ) {

                    return null;

                }


                const number =
                    Number(
                        String(value)
                            .replace(/,/g, "")
                            .trim()
                    );


                return Number.isFinite(number)
                    ? number
                    : null;

            }
        );


    if (chartTitle) {

        chartTitle.textContent =
            `${columnName} Overview${rows.length > 20 ? " (first 20 rows)" : ""}`;

    }


    // =====================================
    // CHART TYPE
    // =====================================

    const selectedChartType =
        chartTypeSelector
            ? chartTypeSelector.value
            : "bar";


    // =====================================
    // DESTROY OLD CHART
    // =====================================

    if (currentChart) {

        currentChart.destroy();

        currentChart =
            null;

    }


    // =====================================
    // BAR CHART
    // =====================================

    if (
        selectedChartType === "bar"
    ) {

        currentChart =
            new Chart(
                csvDataChart,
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
                                    1,

                                borderRadius:
                                    6,

                                backgroundColor:
                                    "rgba(79, 125, 243, 0.65)",

                                borderColor:
                                    "#4F7DF3"

                            }

                        ]

                    },

                    options: {

                        responsive:
                            true,

                        maintainAspectRatio:
                            false,

                        animation: {
                            duration: 500
                        },

                        plugins: {

                            legend: {
                                display: true
                            },

                            tooltip: {
                                enabled: true
                            }

                        },

                        scales: {

                            y: {

                                beginAtZero:
                                    true,

                                ticks: {
                                    precision: 0
                                }

                            },

                            x: {

                                grid: {
                                    display: false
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

        currentChart =
            new Chart(
                csvDataChart,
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
                                    "#4F7DF3",

                                backgroundColor:
                                    "rgba(79, 125, 243, 0.12)",

                                fill:
                                    true,

                                tension:
                                    0.35,

                                pointRadius:
                                    4,

                                pointHoverRadius:
                                    6

                            }

                        ]

                    },

                    options: {

                        responsive:
                            true,

                        maintainAspectRatio:
                            false,

                        animation: {
                            duration: 500
                        },

                        plugins: {

                            legend: {
                                display: true
                            },

                            tooltip: {
                                enabled: true
                            }

                        },

                        scales: {

                            y: {

                                beginAtZero:
                                    true

                            },

                            x: {

                                grid: {
                                    display: false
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

        currentChart =
            new Chart(
                csvDataChart,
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

                                backgroundColor: [

                                    "#4F7DF3",
                                    "#48C7D9",
                                    "#32B583",
                                    "#7C6CF2",
                                    "#F4B942",
                                    "#E879A8",
                                    "#5B9CF6",
                                    "#62C7A8",
                                    "#8B7CF6",
                                    "#F28E8E",
                                    "#6FCF97",
                                    "#9B8AFB",
                                    "#56CCF2",
                                    "#F2C94C",
                                    "#BB6BD9",
                                    "#27AE60",
                                    "#2D9CDB",
                                    "#F2994A",
                                    "#EB5757",
                                    "#6D5DFC"

                                ],

                                borderWidth:
                                    2,

                                borderColor:
                                    "#FFFFFF"

                            }

                        ]

                    },

                    options: {

                        responsive:
                            true,

                        maintainAspectRatio:
                            false,

                        animation: {
                            duration: 500
                        },

                        plugins: {

                            legend: {

                                display:
                                    true,

                                position:
                                    "right"

                            },

                            tooltip: {

                                enabled:
                                    true

                            }

                        }

                    }

                }

            );

    }

}


// =========================================
// DOWNLOAD CHART
// =========================================

if (downloadChartButton) {

    downloadChartButton.addEventListener(
        "click",
        function () {

            if (
                !currentChart
            ) {

                showError(
                    "Please upload a CSV file and create a chart first."
                );

                return;

            }


            try {

                const link =
                    document.createElement("a");


                link.download =
                    "datalens-chart.png";


                link.href =
                    currentChart.toBase64Image(
                        "image/png",
                        1
                    );


                document.body.appendChild(
                    link
                );


                link.click();


                link.remove();

            } catch (error) {

                console.error(
                    "Chart download error:",
                    error
                );


                showError(
                    "Unable to download the chart."
                );

            }

        }
    );

}


// =========================================
// AUTOMATIC DATA INSIGHTS
// =========================================

function createCSVAutomaticInsights(
    headers,
    rows,
    numericColumnIndexes,
    missingCount
) {

    if (!csvInsightsGrid) {
        return;
    }


    csvInsightsGrid.innerHTML =
        "";


    if (
        !rows ||
        rows.length === 0
    ) {

        createCSVInsightCard(
            "!",
            "No Data",
            "No usable data is available for automatic insights."
        );

        if (csvInsightsSection) {

            csvInsightsSection.style.display =
                "block";

        }

        return;

    }


    // =====================================
    // 01 - TOTAL RECORDS
    // =====================================

    createCSVInsightCard(
        "01",
        "Total Records",
        `Your CSV file contains <span class="insight-highlight">${rows.length}</span> data records.`
    );


    // =====================================
    // 02 - TOTAL COLUMNS
    // =====================================

    createCSVInsightCard(
        "02",
        "Total Columns",
        `The CSV file contains <span class="insight-highlight">${headers.length}</span> columns.`
    );


    // =====================================
    // 03 - NUMERIC COLUMNS
    // =====================================

    createCSVInsightCard(
        "03",
        "Numeric Columns",
        `DataLens detected <span class="insight-highlight">${numericColumnIndexes.length}</span> numeric columns suitable for statistics and charts.`
    );


    // =====================================
    // 04 - DATA COMPLETENESS
    // =====================================

    if (
        missingCount === 0
    ) {

        createCSVInsightCard(
            "04",
            "Data Completeness",
            `No missing values were detected. <span class="insight-highlight">All cells contain data.</span>`
        );

    } else {

        createCSVInsightCard(
            "04",
            "Missing Values",
            `DataLens found <span class="insight-highlight">${missingCount}</span> missing values in the dataset.`
        );

    }


    // =====================================
    // 05 - HIGHEST VALUE
    // =====================================

    let highestValue =
        null;


    numericColumnIndexes.forEach(
        function (columnIndex) {

            const values =
                getNumericValues(
                    rows,
                    columnIndex
                );


            if (
                values.length === 0
            ) {

                return;

            }


            const { maximum } = getNumericMinMax(values);


            if (
                highestValue === null ||
                maximum > highestValue.value
            ) {

                highestValue = {

                    name:
                        headers[columnIndex],

                    value:
                        maximum

                };

            }

        }
    );


    if (highestValue) {

        createCSVInsightCard(
            "05",
            "Highest Value",
            `<span class="insight-highlight">${highestValue.name}</span> has the highest recorded value of <span class="insight-highlight">${formatNumber(highestValue.value)}</span>.`
        );

    }


    // =====================================
    // 06 - LOWEST VALUE
    // =====================================

    let lowestValue =
        null;


    numericColumnIndexes.forEach(
        function (columnIndex) {

            const values =
                getNumericValues(
                    rows,
                    columnIndex
                );


            if (
                values.length === 0
            ) {

                return;

            }


            const { minimum } = getNumericMinMax(values);


            if (
                lowestValue === null ||
                minimum < lowestValue.value
            ) {

                lowestValue = {

                    name:
                        headers[columnIndex],

                    value:
                        minimum

                };

            }

        }
    );


    if (lowestValue) {

        createCSVInsightCard(
            "06",
            "Lowest Value",
            `<span class="insight-highlight">${lowestValue.name}</span> has the lowest recorded value of <span class="insight-highlight">${formatNumber(lowestValue.value)}</span>.`
        );

    }


    // =====================================
    // 07 - DATA QUALITY
    // =====================================

    const totalCells =
        rows.length *
        headers.length;


    if (
        totalCells > 0
    ) {

        const completeness =
            (
                (
                    totalCells -
                    missingCount
                ) /
                totalCells
            ) * 100;


        createCSVInsightCard(
            "07",
            "Data Quality",
            `Overall data completeness is approximately <span class="insight-highlight">${completeness.toFixed(1)}%</span>.`
        );

    }


    // =====================================
    // SHOW INSIGHTS
    // =====================================

    if (csvInsightsSection) {

        csvInsightsSection.style.display =
            "block";

    }

}


// =========================================
// CREATE INSIGHT CARD
// =========================================

function createCSVInsightCard(
    icon,
    title,
    message
) {

    if (
        !csvInsightsGrid
    ) {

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


    const safeMessage = String(message).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
    paragraph.innerHTML = safeMessage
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


    csvInsightsGrid.appendChild(
        card
    );

}


// =========================================
// CHECK NUMERIC VALUE
// =========================================

function isNumericValue(
    value
) {

    if (
        value === null ||
        value === undefined
    ) {

        return false;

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
        Number.isFinite(
            Number(cleaned)
        )
    );

}


// =========================================
// FORMAT NUMBER
// =========================================

function formatNumber(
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
// ESCAPE HTML
// =========================================

// =========================================
// RESET ANALYSIS
// =========================================

function resetAnalysis() {

    currentCSVData =
        [];

    currentHeaders =
        [];


    // =====================================
    // DESTROY CHART
    // =====================================

    if (currentChart) {

        currentChart.destroy();

        currentChart =
            null;

    }


    // =====================================
    // HIDE ANALYSIS
    // =====================================

    if (analysisArea) {

        analysisArea.style.display =
            "none";

    }


    // =====================================
    // CLEAR TABLES
    // =====================================

    if (tableHead) {

        tableHead.innerHTML =
            "";

    }


    if (tableBody) {

        tableBody.innerHTML =
            "";

    }


    if (statisticsTableBody) {

        statisticsTableBody.innerHTML =
            "";

    }


    // =====================================
    // RESET INSIGHTS
    // =====================================

    if (csvInsightsGrid) {

        csvInsightsGrid.innerHTML =
            "";

    }


    if (csvInsightsSection) {

        csvInsightsSection.style.display =
            "none";

    }


    // =====================================
    // RESET CHART SELECTOR
    // =====================================

    if (chartColumnSelector) {

        chartColumnSelector.innerHTML =
            "";

    }


    if (chartTitle) {

        chartTitle.textContent =
            "Column Overview";

    }


    // =====================================
    // RESET OVERVIEW
    // =====================================

    if (totalRows) {

        totalRows.textContent =
            "0";

    }


    if (totalColumns) {

        totalColumns.textContent =
            "0";

    }


    if (numericColumns) {

        numericColumns.textContent =
            "0";

    }


    if (missingValues) {

        missingValues.textContent =
            "0";

    }


    if (previewInfo) {

        previewInfo.textContent =
            "First 10 rows";

    }

}


// =========================================
// ERROR MESSAGE
// =========================================

function showError(
    message
) {

    if (
        !csvErrorMessage
    ) {

        return;

    }


    csvErrorMessage.textContent =
        message;


    csvErrorMessage.style.display =
        "block";

}


// =========================================
// CLEAR ERROR
// =========================================

function clearError() {

    if (
        !csvErrorMessage
    ) {

        return;

    }


    csvErrorMessage.textContent =
        "";

    csvErrorMessage.style.display =
        "none";

}