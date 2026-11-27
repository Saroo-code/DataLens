// =========================================
// DATALENS STATISTICAL CALCULATOR
// =========================================

const statisticsInput =
    document.getElementById("statisticsInput");

const calculateStatisticsBtn =
    document.getElementById("calculateStatisticsBtn");

const clearStatisticsBtn =
    document.getElementById("clearStatisticsBtn");

const statisticsError =
    document.getElementById("statisticsError");


// =========================================
// RESULT ELEMENTS
// =========================================

const resultCount =
    document.getElementById("resultCount");

const resultSum =
    document.getElementById("resultSum");

const resultMean =
    document.getElementById("resultMean");

const resultMedian =
    document.getElementById("resultMedian");

const resultMode =
    document.getElementById("resultMode");

const resultMinimum =
    document.getElementById("resultMinimum");

const resultMaximum =
    document.getElementById("resultMaximum");

const resultRange =
    document.getElementById("resultRange");

const resultVariance =
    document.getElementById("resultVariance");

const resultStandardDeviation =
    document.getElementById("resultStandardDeviation");

const varianceType =
    document.getElementById("varianceType");

const copyStatisticsBtn =
    document.getElementById("copyStatisticsBtn");

const downloadStatisticsBtn =
    document.getElementById("downloadStatisticsBtn");


// =========================================
// FORMAT NUMBER
// =========================================

function formatNumber(value) {

    if (!Number.isFinite(value)) {
        return "—";
    }

    return Number(value.toFixed(6)).toLocaleString(
        "en-US",
        {
            maximumFractionDigits: 6
        }
    );
}


// =========================================
// GET NUMBERS
// =========================================

function getNumbers() {

    const input =
        statisticsInput.value.trim();

    if (!input) {
        throw new Error(
            "Please enter some numerical data."
        );
    }


    const values =
        input
            .split(/[\s,;]+/)
            .map(value => value.trim())
            .filter(value => value !== "")
            .map(Number);


    if (values.length === 0) {
        throw new Error(
            "Please enter valid numbers."
        );
    }


    if (values.some(value => !Number.isFinite(value))) {
        throw new Error(
            "Please enter numbers only."
        );
    }


    return values;
}


// =========================================
// SUM
// =========================================

function calculateSum(numbers) {

    return numbers.reduce(
        (total, number) =>
            total + number,
        0
    );
}


// =========================================
// MEAN
// =========================================

function calculateMean(numbers) {

    return calculateSum(numbers) /
        numbers.length;
}


// =========================================
// MEDIAN
// =========================================

function calculateMedian(numbers) {

    const sorted =
        [...numbers].sort(
            (a, b) => a - b
        );

    const middle =
        Math.floor(sorted.length / 2);


    if (sorted.length % 2 === 0) {

        return (
            sorted[middle - 1] +
            sorted[middle]
        ) / 2;

    }


    return sorted[middle];
}


// =========================================
// MODE
// =========================================

function calculateMode(numbers) {

    const frequency = new Map();


    numbers.forEach(number => {

        frequency.set(
            number,
            (frequency.get(number) || 0) + 1
        );

    });


    let highestFrequency = 0;


    frequency.forEach(count => {

        if (count > highestFrequency) {
            highestFrequency = count;
        }

    });


    // No repeated value
    if (highestFrequency === 1) {
        return "No mode";
    }


    const modes = [];


    frequency.forEach(
        (count, number) => {

            if (count === highestFrequency) {
                modes.push(number);
            }

        }
    );


    return modes
        .sort((a, b) => a - b)
        .map(formatNumber)
        .join(", ");
}


// =========================================
// VARIANCE
// =========================================

function calculateVariance(numbers, mean) {
    if (!Array.isArray(numbers) || numbers.length === 0) return NaN;
    if (varianceType.value === "sample" && numbers.length < 2) return NaN;

    let total = 0;
    for (const number of numbers) {
        const difference = number - mean;
        total += difference * difference;
    }

    return total / (varianceType.value === "sample"
        ? numbers.length - 1
        : numbers.length);
}

// =========================================
// STANDARD DEVIATION
// =========================================

function calculateStandardDeviation(
    variance
) {

    return Math.sqrt(variance);
}


// =========================================
// DISPLAY RESULTS
// =========================================

function displayResults(numbers) {

    const statisticsResults =
        document.getElementById("statisticsResults");


    const count =
        numbers.length;

    const sum =
        calculateSum(numbers);

    const mean =
        calculateMean(numbers);

    const median =
        calculateMedian(numbers);

    const mode =
        calculateMode(numbers);

    let minimum = Infinity;
    let maximum = -Infinity;
    for (const number of numbers) {
        if (number < minimum) minimum = number;
        if (number > maximum) maximum = number;
    }

    const range =
        maximum - minimum;

    const variance =
        calculateVariance(
            numbers,
            mean
        );

    const standardDeviation =
        calculateStandardDeviation(
            variance
        );


    resultCount.textContent =
        count.toLocaleString("en-US");

    resultSum.textContent =
        formatNumber(sum);

    resultMean.textContent =
        formatNumber(mean);

    resultMedian.textContent =
        formatNumber(median);

    resultMode.textContent =
        mode;

    resultMinimum.textContent =
        formatNumber(minimum);

    resultMaximum.textContent =
        formatNumber(maximum);

    resultRange.textContent =
        formatNumber(range);

    resultVariance.textContent =
        Number.isFinite(variance) ? formatNumber(variance) : "N/A";

    resultStandardDeviation.textContent =
        Number.isFinite(standardDeviation)
            ? formatNumber(standardDeviation)
            : "N/A";


    // =========================================
    // RESULT ANIMATION
    // =========================================

    if (statisticsResults) {
        statisticsResults.classList.remove("results-active");
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                statisticsResults.classList.add("results-active");
            });
        });
    }

}

// =========================================
// CALCULATE
// =========================================

function calculateStatistics() {

    statisticsError.textContent = "";


    try {

        const numbers =
            getNumbers();

        displayResults(numbers);

    } catch (error) {
        statisticsError.textContent = error.message;
        [
            resultCount, resultSum, resultMean, resultMedian, resultMode,
            resultMinimum, resultMaximum, resultRange, resultVariance,
            resultStandardDeviation
        ].forEach(element => {
            if (element) element.textContent = "—";
        });
        if (statisticsChart) {
            statisticsChart.destroy();
            statisticsChart = null;
        }
        const resultsWrapper = document.getElementById("statisticsResults");
        if (resultsWrapper) resultsWrapper.classList.remove("results-active");
    }
}


// =========================================
// CLEAR
// =========================================

function clearStatistics() {

    statisticsInput.value = "";

    statisticsError.textContent = "";

    const resultsWrapper = document.getElementById("statisticsResults");
    if (resultsWrapper) resultsWrapper.classList.remove("results-active");

    resultCount.textContent = "—";
    resultSum.textContent = "—";
    resultMean.textContent = "—";
    resultMedian.textContent = "—";
    resultMode.textContent = "—";
    resultMinimum.textContent = "—";
    resultMaximum.textContent = "—";
    resultRange.textContent = "—";
    resultVariance.textContent = "—";
    resultStandardDeviation.textContent = "—";

}


// =========================================
// BUTTON EVENTS
// =========================================

calculateStatisticsBtn.addEventListener(
    "click",
    calculateStatistics
);


clearStatisticsBtn.addEventListener(
    "click",
    clearStatistics
);


// =========================================
// COPY RESULTS
// =========================================

async function copyStatisticsResults() {

    const resultsText = `
DataLens Statistical Results

Count: ${resultCount.textContent}
Sum: ${resultSum.textContent}
Mean: ${resultMean.textContent}
Median: ${resultMedian.textContent}
Mode: ${resultMode.textContent}
Minimum: ${resultMinimum.textContent}
Maximum: ${resultMaximum.textContent}
Range: ${resultRange.textContent}
Variance: ${resultVariance.textContent}
Standard Deviation: ${resultStandardDeviation.textContent}
`.trim();


    try {

        await navigator.clipboard.writeText(
            resultsText
        );


        copyStatisticsBtn.textContent =
            "Copied ✓";

        copyStatisticsBtn.classList.add(
            "copied"
        );


        setTimeout(() => {

            copyStatisticsBtn.textContent =
                "Copy Results";

            copyStatisticsBtn.classList.remove(
                "copied"
            );

        }, 2000);


    } catch (error) {

        copyStatisticsBtn.textContent =
            "Copy Failed";

        setTimeout(() => {

            copyStatisticsBtn.textContent =
                "Copy Results";

        }, 2000);

    }

}


if (copyStatisticsBtn) {
    copyStatisticsBtn.addEventListener("click", copyStatisticsResults);
}


// =========================================
// KEYBOARD SHORTCUT
// Ctrl + Enter
// =========================================

statisticsInput.addEventListener(
    "keydown",
    event => {

        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {

            calculateStatistics();

        }

    }
);


// =========================================
// DOWNLOAD RESULTS AS CSV
// =========================================

function downloadStatisticsCSV() {

    const csvContent = [
        ["Statistic", "Value"],
        ["Count", resultCount.textContent],
        ["Sum", resultSum.textContent],
        ["Mean", resultMean.textContent],
        ["Median", resultMedian.textContent],
        ["Mode", resultMode.textContent],
        ["Minimum", resultMinimum.textContent],
        ["Maximum", resultMaximum.textContent],
        ["Range", resultRange.textContent],
        ["Variance", resultVariance.textContent],
        [
            "Standard Deviation",
            resultStandardDeviation.textContent
        ]
    ]
        .map(row => row.join(","))
        .join("\n");


    const blob = new Blob(
        [csvContent],
        {
            type: "text/csv;charset=utf-8"
        }
    );


    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");

    link.href = url;

    link.download =
        "datalens-statistical-results.csv";

    link.style.display = "none";


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);


    URL.revokeObjectURL(url);


    downloadStatisticsBtn.textContent =
        "Downloaded ✓";


    setTimeout(() => {

        downloadStatisticsBtn.textContent =
            "Download CSV";

    }, 2000);

}


// =========================================
// DOWNLOAD BUTTON EVENT
// =========================================

if (downloadStatisticsBtn) {
    downloadStatisticsBtn.addEventListener("click", downloadStatisticsCSV);
}


// =========================================
// DOWNLOAD RESULTS AS PDF
// =========================================

const downloadStatisticsPDFBtn =
    document.getElementById("downloadStatisticsPDFBtn");


function downloadStatisticsPDF() {

    // Check if results are available
    if (resultCount.textContent === "—") {

        statisticsError.textContent =
            "Please calculate statistics before downloading the PDF.";

        return;
    }


    // Get jsPDF
    if (!window.jspdf || typeof window.jspdf.jsPDF !== "function") {
        statisticsError.textContent = "PDF export library is unavailable. Please check your connection and reload the page.";
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();


    // =========================================
    // PDF HEADER
    // =========================================

    doc.setFontSize(20);

    doc.setFont("helvetica", "bold");

    doc.text(
        "DataLens",
        20,
        22
    );


    doc.setFontSize(14);

    doc.setFont("helvetica", "normal");

    doc.text(
        "Statistical Analysis Report",
        20,
        32
    );


    // =========================================
    // DATE
    // =========================================

    const reportDate =
        new Date().toLocaleString();

    doc.setFontSize(9);

    doc.setTextColor(100);

    doc.text(
        `Generated: ${reportDate}`,
        20,
        41
    );


    // =========================================
    // LINE
    // =========================================

    doc.setDrawColor(200);

    doc.line(
        20,
        47,
        190,
        47
    );


    // =========================================
    // STATISTICS
    // =========================================

    const statistics = [

        ["Count", resultCount.textContent],

        ["Sum", resultSum.textContent],

        ["Mean", resultMean.textContent],

        ["Median", resultMedian.textContent],

        ["Mode", resultMode.textContent],

        ["Minimum", resultMinimum.textContent],

        ["Maximum", resultMaximum.textContent],

        ["Range", resultRange.textContent],

        [
            "Variance",
            resultVariance.textContent
        ],

        [
            "Standard Deviation",
            resultStandardDeviation.textContent
        ]

    ];


    let y =
        60;


    // =========================================
    // TABLE HEADER
    // =========================================

    doc.setFillColor(
        240,
        242,
        245
    );

    doc.rect(
        20,
        y - 7,
        170,
        10,
        "F"
    );


    doc.setFontSize(10);

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setTextColor(30);

    doc.text(
        "Statistic",
        25,
        y
    );

    doc.text(
        "Value",
        125,
        y
    );


    y += 12;


    // =========================================
    // TABLE ROWS
    // =========================================

    doc.setFont(
        "helvetica",
        "normal"
    );


    statistics.forEach(
        ([label, value]) => {

            doc.setTextColor(50);

            doc.text(
                label,
                25,
                y
            );

            doc.text(
                String(value),
                125,
                y
            );


            doc.setDrawColor(
                225
            );

            doc.line(
                20,
                y + 3,
                190,
                y + 3
            );


            y += 10;

        }
    );


    // =========================================
    // VARIANCE TYPE
    // =========================================

    y += 8;

    doc.setFontSize(9);

    doc.setTextColor(100);

    doc.text(
        `Variance Type: ${varianceType.value}`,
        20,
        y
    );


    // =========================================
    // ADD CHART TO PDF
    // =========================================

    if (statisticsChart) {

        const chartImage =
            statisticsChart.toBase64Image();

        y += 15;

        doc.setFontSize(12);

        doc.setFont(
            "helvetica",
            "bold"
        );

        doc.setTextColor(30);

        doc.text(
            "Data Visualization",
            20,
            y
        );

        y += 8;

        doc.addImage(
            chartImage,
            "PNG",
            20,
            y,
            170,
            85
        );

    }


    // =========================================
    // FOOTER
    // =========================================

    const pageHeight =
        doc.internal.pageSize.height;

    doc.setFontSize(8);

    doc.setTextColor(130);

    doc.text(
        "Generated by DataLens",
        20,
        pageHeight - 12
    );


    // =========================================
    // SAVE PDF
    // =========================================

    doc.save(
        "datalens-statistical-report.pdf"
    );


    // =========================================
    // BUTTON FEEDBACK
    // =========================================

    downloadStatisticsPDFBtn.textContent =
        "Downloaded ✓";


    setTimeout(() => {

        downloadStatisticsPDFBtn.textContent =
            "Download PDF";

    }, 2000);

}


// =========================================
// PDF BUTTON EVENT
// =========================================

if (downloadStatisticsPDFBtn) {
    downloadStatisticsPDFBtn.addEventListener("click", downloadStatisticsPDF);
}


// =========================================
// DATALENS DATA VISUALIZATION
// =========================================

const statisticsChartCanvas =
    document.getElementById("statisticsChart");

const chartTypeButtons =
    document.querySelectorAll(".chart-type-btn");

const chartTitle =
    document.getElementById("chartTitle");

const downloadChartBtn =
    document.getElementById("downloadChartBtn");

let statisticsChart = null;

let currentChartType = "bar";


// =========================================
// CHART LABELS
// =========================================

function getChartLabels(numbers) {

    return numbers.map(
        (_, index) => `Value ${index + 1}`
    );

}


// =========================================
// CREATE / UPDATE CHART
// =========================================

function createStatisticsChart(
    numbers,
    chartType = "bar"
) {

    if (!statisticsChartCanvas || !window.Chart) {
        return;
    }


    // Destroy previous chart
    if (statisticsChart) {

        statisticsChart.destroy();

        statisticsChart = null;

    }


    const labels =
        getChartLabels(numbers);


    if (typeof Chart === "undefined") {
        statisticsError.textContent = "Chart library is unavailable. Please check your connection and reload the page.";
        return;
    }

    statisticsChart =
        new Chart(
            statisticsChartCanvas,
            {
                type: chartType,

                data: {

                    labels: labels,

                    datasets: [

                        {
                            label: "Data Values",

                            data: numbers,

                            borderWidth: 2,

                            borderRadius:
                                chartType === "bar"
                                    ? 6
                                    : 0,

                            tension: 0.35,

                            backgroundColor:
                                chartType === "pie"
                                    ? [
                                        "#2563eb",
                                        "#3b82f6",
                                        "#60a5fa",
                                        "#93c5fd",
                                        "#1d4ed8",
                                        "#1e40af",
                                        "#38bdf8",
                                        "#0284c7"
                                    ]
                                    : "rgba(37, 99, 235, 0.65)",

                            borderColor:
                                "#2563eb",

                            pointBackgroundColor:
                                "#2563eb",

                            pointBorderColor:
                                "#ffffff",

                            pointRadius:
                                chartType === "line"
                                    ? 4
                                    : 0,

                            pointHoverRadius:
                                chartType === "line"
                                    ? 6
                                    : 0

                        }

                    ]

                },


                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    animation: {

                        duration: 700,

                        easing: "easeOutQuart"

                    },


                    plugins: {

                        legend: {

                            display:
                                chartType === "pie",

                            labels: {

                                color: "#64748b",

                                font: {

                                    size: 13,

                                    weight: "600"

                                }

                            }

                        },

                        tooltip: {

                            enabled: true

                        }

                    },


                    scales:
                        chartType === "pie"
                            ? {}
                            : {

                                x: {

                                    ticks: {

                                        color: "#64748b",

                                        maxRotation: 45,

                                        minRotation: 0,

                                        font: {

                                            size: 12,

                                            weight: "600"

                                        }

                                    },

                                    grid: {

                                        color:
                                            "rgba(100, 116, 139, 0.35)"

                                    }

                                },

                                y: {

                                    beginAtZero: true,

                                    ticks: {

                                        color: "#64748b",

                                        font: {

                                            size: 12,

                                            weight: "600"

                                        }

                                    },

                                    grid: {

                                        color:
                                            "rgba(100, 116, 139, 0.35)"

                                    }

                                }

                            }

                }

            }
        );


    // Update title

    if (chartTitle) {

        const titleMap = {

            bar: "Bar Chart",

            line: "Line Chart",

            pie: "Pie Chart"

        };

        chartTitle.textContent =
            titleMap[chartType];

    }

}


// =========================================
// CHART TYPE BUTTONS
// =========================================

chartTypeButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                const chartType =
                    button.dataset.chartType;

                currentChartType =
                    chartType;


                chartTypeButtons.forEach(
                    btn => {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                button.classList.add(
                    "active"
                );


                try {

                    const numbers =
                        getNumbers();

                    createStatisticsChart(
                        numbers,
                        chartType
                    );

                } catch (error) {

                    statisticsError.textContent =
                        error.message;

                }

            }
        );

    }
);


// =========================================
// UPDATE CHART AFTER CALCULATION
// =========================================

const originalCalculateStatistics =
    calculateStatistics;


calculateStatistics = function () {

    originalCalculateStatistics();


    try {

        const numbers =
            getNumbers();

        createStatisticsChart(
            numbers,
            currentChartType
        );

    } catch (error) {

        // Existing calculator handles the error.
    }

};


// =========================================
// CLEAR CHART
// =========================================

const originalClearStatistics =
    clearStatistics;


clearStatistics = function () {

    originalClearStatistics();


    if (statisticsChart) {

        statisticsChart.destroy();

        statisticsChart = null;

    }


    if (chartTitle) {

        chartTitle.textContent =
            "Bar Chart";

    }


    currentChartType = "bar";


    chartTypeButtons.forEach(
        (button, index) => {

            button.classList.toggle(
                "active",
                index === 0
            );

        }
    );

};


// =========================================
// DOWNLOAD RESULTS AS PDF
// =========================================

// =========================================
// DOWNLOAD CHART AS PDF
// =========================================

const downloadChartPDFBtn =
    document.getElementById("downloadChartPDFBtn");


function downloadChartPDF() {

    // =========================================
    // CHECK CHART
    // =========================================

    if (!statisticsChart) {

        statisticsError.textContent =
            "Please calculate statistics before downloading the chart PDF.";

        return;
    }


    // =========================================
    // CHECK jsPDF
    // =========================================

    if (
        !window.jspdf ||
        !window.jspdf.jsPDF
    ) {

        statisticsError.textContent =
            "PDF library could not be loaded. Please refresh the page.";

        return;
    }


    // =========================================
    // CREATE PDF
    // =========================================

    const { jsPDF } =
        window.jspdf;


    const doc =
        new jsPDF("landscape");


    // =========================================
    // HEADER
    // =========================================

    doc.setFont(
        "helvetica",
        "bold"
    );

    doc.setFontSize(18);

    doc.setTextColor(
        23,
        32,
        51
    );

    doc.text(
        "DataLens - Data Visualization",
        15,
        18
    );


    // =========================================
    // CHART INFORMATION
    // =========================================

    doc.setFont(
        "helvetica",
        "normal"
    );

    doc.setFontSize(10);

    doc.setTextColor(
        100
    );

    doc.text(
        `Chart Type: ${currentChartType.toUpperCase()}`,
        15,
        27
    );


    doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        15,
        33
    );


    // =========================================
    // GET CHART IMAGE
    // =========================================

    const chartImage =
        statisticsChart.toBase64Image(
            "image/png",
            1
        );


    // =========================================
    // ADD CHART TO PDF
    // =========================================

    doc.addImage(
        chartImage,
        "PNG",
        15,
        42,
        267,
        140
    );


    // =========================================
    // FOOTER
    // =========================================

    doc.setFontSize(8);

    doc.setTextColor(
        130
    );

    doc.text(
        "Generated by DataLens",
        15,
        200
    );


    // =========================================
    // SAVE CHART PDF
    // =========================================

    doc.save(
        `datalens-${currentChartType}-chart.pdf`
    );


    // =========================================
    // BUTTON FEEDBACK
    // =========================================

    downloadChartPDFBtn.textContent =
        "Downloaded ✓";


    setTimeout(() => {

        downloadChartPDFBtn.textContent =
            "Download PDF";

    }, 2000);

}


// =========================================
// CHART PDF BUTTON EVENT
// =========================================

if (downloadChartPDFBtn) {

    downloadChartPDFBtn.addEventListener(
        "click",
        downloadChartPDF
    );

}


// =========================================
// DOWNLOAD CHART AS PNG
// =========================================

if (downloadChartBtn) downloadChartBtn.addEventListener(
    "click",
    () => {

        if (!statisticsChart) {

            statisticsError.textContent =
                "Please calculate statistics before downloading the chart.";

            return;
        }


        const link =
            document.createElement("a");


        link.href =
            statisticsChart.toBase64Image(
                "image/png",
                1
            );


        link.download =
            `datalens-${currentChartType}-chart.png`;


        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);


        downloadChartBtn.textContent =
            "Downloaded ✓";


        setTimeout(() => {

            downloadChartBtn.textContent =
                "Download PNG";

        }, 2000);

    }
);
