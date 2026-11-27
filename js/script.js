// =========================================
// DATALENS JAVASCRIPT
// =========================================


// =========================================
// FILE UPLOAD
// =========================================

const fileInput = document.getElementById("fileInput");



// =========================================
// MOBILE MENU
// =========================================

const menuToggle =
    document.querySelector(".menu-toggle");

const navMenu =
    document.querySelector(".nav-menu");

const navActions =
    document.querySelector(".nav-actions");


if (menuToggle && navMenu && navActions) {

    menuToggle.addEventListener("click", function () {

        const menuOpen =
            navMenu.classList.contains("mobile-open");

        if (menuOpen) {

            navMenu.classList.remove("mobile-open");
            navActions.classList.remove("mobile-open");

        } else {

            navMenu.classList.add("mobile-open");
            navActions.classList.add("mobile-open");

        }

    });

}


// =========================================
// CLOSE MOBILE MENU AFTER CLICK
// =========================================

const navLinks =
    document.querySelectorAll(".nav-menu a");

navLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        if (navMenu) {
            navMenu.classList.remove("mobile-open");
        }

        if (navActions) {
            navActions.classList.remove("mobile-open");
        }

    });

});


// =========================================
// DRAG & DROP UPLOAD
// =========================================

const uploadBox =
    document.querySelector(".upload-box");


if (uploadBox && fileInput) {

    uploadBox.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();

            uploadBox.classList.add("drag-active");

        }
    );


    uploadBox.addEventListener(
        "dragleave",
        function () {

            uploadBox.classList.remove(
                "drag-active"
            );

        }
    );


    uploadBox.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();

            uploadBox.classList.remove(
                "drag-active"
            );

            const files =
                event.dataTransfer.files;

            if (files.length > 0) {

                fileInput.files = files;

                fileInput.dispatchEvent(
                    new Event("change")
                );

            }

        }
    );

}


// =========================================
// SCROLL REVEAL
// =========================================

const revealElements =
    document.querySelectorAll(
        ".feature-card, .step, .faq-item, .upload-box"
    );


const observer =
    new IntersectionObserver(
        function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "show"
                    );

                    observer.unobserve(
                        entry.target
                    );

                }

            });

        },
        {
            threshold: 0.12
        }
    );


revealElements.forEach(function (element) {

    element.classList.add("reveal");

    observer.observe(element);

});


// =========================================
// CURRENT YEAR
// =========================================

const yearElement =
    document.querySelector(
        ".footer-bottom span:first-child"
    );


if (yearElement) {

    const currentYear =
        new Date().getFullYear();

    yearElement.textContent =
        `© ${currentYear} DataLens. All rights reserved.`;

}
// =========================================
// BUSINESS AI — DATA DETECTION
// =========================================

let businessData = [];

let businessColumns = [];

let detectedBusinessFields = {};


// =========================================
// BUSINESS COLUMN KEYWORDS
// =========================================

const businessColumnKeywords = {
    revenue: ["total revenue", "revenue", "total sales", "sales", "sale amount", "sales amount", "amount paid", "income", "earning", "earnings"],
    profit: ["net profit", "gross profit", "profit amount", "profit", "margin"],
    order: ["order id", "order number", "order no", "invoice id", "invoice number", "transaction id"],
    orderCount: ["total orders", "order count", "orders count", "number of orders", "orders"],
    customer: ["customer id", "customer", "client id", "client", "buyer", "user id", "user"],
    date: ["order date", "sales date", "transaction date", "created at", "timestamp", "date", "created"],
    product: ["product name", "product id", "product", "item name", "item"],
    category: ["product category", "category", "segment", "type"]
};


// =========================================
// NORMALIZE COLUMN NAME
// =========================================

function normalizeBusinessColumnName(column) {

    return String(column)
        .toLowerCase()
        .trim()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ");

}


// =========================================
// DETECT BUSINESS FIELD
// =========================================

function detectBusinessField(columnName) {
    const normalized = normalizeBusinessColumnName(columnName);
    const fieldPriority = ["order", "orderCount", "customer", "date", "profit", "revenue", "product", "category"];

    for (const field of fieldPriority) {
        const keywords = businessColumnKeywords[field] || [];
        if (keywords.some(keyword => normalized === keyword)) return field;
    }

    // Conservative phrase matching: never classify generic "total" as revenue.
    for (const field of fieldPriority) {
        const keywords = businessColumnKeywords[field] || [];
        if (keywords.some(keyword => keyword.length >= 5 && normalized.includes(keyword))) return field;
    }
    return null;
}

// =========================================
// DETECT BUSINESS COLUMNS
// =========================================

function detectBusinessColumns(data) {

    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        return {};

    }


    const columns =
        Object.keys(data[0]);


    businessColumns =
        columns;


    const detected = {};


    columns.forEach(function (column) {

        const field =
            detectBusinessField(column);


        if (
            field &&
            !detected[field]
        ) {

            detected[field] = column;

        }

    });


    return detected;

}


// =========================================
// FORMAT BUSINESS NUMBER
// =========================================

function formatBusinessNumber(value) {

    if (
        value === null ||
        value === undefined ||
        value === "" ||
        !Number.isFinite(Number(value))
    ) {

        return "—";

    }


    return Number(value).toLocaleString(
        undefined,
        {
            maximumFractionDigits: 2
        }
    );

}


// =========================================
// GET NUMERIC VALUE
// =========================================

function getBusinessNumericValue(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    if (typeof value === "number") return Number.isFinite(value) ? value : null;

    const cleaned = String(value).trim().replace(/[$£€,%\s,]/g, "");
    if (!cleaned || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(cleaned)) return null;
    const number = Number(cleaned);
    return Number.isFinite(number) ? number : null;
}

function sumBusinessField(data, column) {
    if (!column) return null;
    let total = 0;
    let validCount = 0;
    for (const row of data) {
        const value = getBusinessNumericValue(row[column]);
        if (value !== null) {
            total += value;
            validCount++;
        }
    }
    return validCount ? total : null;
}

// =========================================
// CALCULATE BUSINESS KPI DATA
// =========================================

function calculateBusinessKPIs(data, detected) {
    const revenue = sumBusinessField(data, detected.revenue);
    const profit = sumBusinessField(data, detected.profit);

    let orders = null;
    if (detected.order) {
        const identifiers = data
            .map(row => row[detected.order])
            .filter(value => value !== undefined && value !== null && String(value).trim() !== "")
            .map(value => String(value).trim());
        orders = new Set(identifiers).size;
    } else if (detected.orderCount) {
        orders = sumBusinessField(data, detected.orderCount);
    }

    let customers = null;
    if (detected.customer) {
        const identifiers = data
            .map(row => row[detected.customer])
            .filter(value => value !== undefined && value !== null && String(value).trim() !== "")
            .map(value => String(value).trim());
        customers = new Set(identifiers).size;
    }

    const averageOrderValue =
        revenue !== null && orders !== null && orders > 0
            ? revenue / orders
            : null;

    return { revenue, profit, orders, customers, averageOrderValue };
}

// =========================================
// UPDATE KPI CARDS
// =========================================

function updateBusinessKPIs(kpis) {

    const revenueElement =
        document.getElementById(
            "businessRevenue"
        );


    const ordersElement =
        document.getElementById(
            "businessOrders"
        );


    const profitElement =
        document.getElementById(
            "businessProfit"
        );


    const customersElement =
        document.getElementById(
            "businessCustomers"
        );


    const averageOrderElement =
        document.getElementById(
            "businessAverageOrder"
        );


    if (revenueElement) {

        revenueElement.textContent = kpis.revenue === null
            ? "N/A"
            : formatBusinessNumber(kpis.revenue);
        revenueElement.title = kpis.revenue === null
            ? "No reliable numeric revenue values were detected."
            : "";

    }


    if (ordersElement) {

        ordersElement.textContent = kpis.orders === null
            ? "N/A"
            : formatBusinessNumber(kpis.orders);
        ordersElement.title = kpis.orders === null
            ? "No order identifier or order-count column was detected."
            : "";

    }


    if (profitElement) {

        profitElement.textContent = kpis.profit === null
            ? "N/A"
            : formatBusinessNumber(kpis.profit);
        profitElement.title = kpis.profit === null
            ? "No reliable numeric profit values were detected."
            : "";

    }


    if (customersElement) {

        customersElement.textContent = kpis.customers === null
            ? "N/A"
            : formatBusinessNumber(kpis.customers);
        customersElement.title = kpis.customers === null
            ? "No customer identifier column was detected."
            : "";

    }


    if (averageOrderElement) {

        averageOrderElement.textContent = kpis.averageOrderValue === null
            ? "N/A"
            : formatBusinessNumber(kpis.averageOrderValue);
        averageOrderElement.title = kpis.averageOrderValue === null
            ? "Average order value requires reliable revenue and order-count data."
            : "";

    }

}


// =========================================
// DISPLAY DETECTED FIELDS
// =========================================

function displayDetectedBusinessFields(
    detected
) {

    const list =
        document.getElementById(
            "detectedFieldsList"
        );


    const count =
        document.getElementById(
            "detectedColumnCount"
        );


    if (!list) {
        return;
    }


    list.innerHTML = "";


    const fields =
        Object.keys(detected);


    if (count) {

        count.textContent =
            `${fields.length} fields`;

    }


    fields.forEach(function (field) {

        const item =
            document.createElement("div");


        item.className =
            "detected-field";


        const fieldName =
            document.createElement("strong");


        fieldName.textContent =
            field
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, function (letter) {
                    return letter.toUpperCase();
                });


        const columnName =
            document.createElement("span");


        columnName.textContent =
            detected[field];


        item.appendChild(fieldName);

        item.appendChild(columnName);

        list.appendChild(item);

    });

}


// =========================================
// SHOW BUSINESS DASHBOARD
// =========================================

function showBusinessDashboard(
    data
) {

    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        return;

    }


    businessData =
        data;


    detectedBusinessFields =
        detectBusinessColumns(data);


    const dashboard =
        document.getElementById(
            "business-dashboard"
        );


    const detectionText =
        document.getElementById(
            "businessDetectionText"
        );


    const detectionStatus =
        document.getElementById(
            "businessDetectionStatus"
        );


    if (dashboard) {

        dashboard.style.display =
            "block";

    }


    const detectedCount =
        Object.keys(
            detectedBusinessFields
        ).length;


    if (detectionText) {

        if (detectedCount > 0) {

            detectionText.textContent =
                `${detectedCount} business fields detected from ${data.length.toLocaleString()} records.`;

        } else {

            detectionText.textContent =
                `Dataset loaded with ${data.length.toLocaleString()} records. No standard business fields were detected yet.`;

        }

    }


    if (detectionStatus) {

        detectionStatus.textContent =
            detectedCount > 0
                ? "Detected"
                : "Analyzed";

    }


    displayDetectedBusinessFields(
        detectedBusinessFields
    );


    const kpis =
        calculateBusinessKPIs(
            data,
            detectedBusinessFields
        );


    updateBusinessKPIs(kpis);

    renderBusinessCharts(
    data,
    detectedBusinessFields
    );

    runBusinessProblemDetection(
    data,
    detectedBusinessFields
    );
    runBusinessInsights(
    data,
    detectedBusinessFields
    );
    runBusinessRecommendations(
    data,
    detectedBusinessFields
    );
    runBusinessHealthAnalysis(
    data,
    detectedBusinessFields
    );

    dashboard.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}
// =========================================
// BUSINESS AI — FILE PROCESSING
// =========================================

function processBusinessFile(file) {

    if (!file) {
        return;
    }


    const fileName =
        file.name.toLowerCase();


    // =====================================
    // CSV FILE
    // =====================================

    if (fileName.endsWith(".csv")) {

        if (typeof Papa === "undefined") {

            alert(
                "CSV parser is not loaded. Please refresh the page."
            );

            return;

        }


        Papa.parse(file, {

            header: true,

            skipEmptyLines: true,

            dynamicTyping: true,

            complete: function (results) {

                if (
                    results.errors &&
                    results.errors.length > 0
                ) {

                    console.warn(
                        "CSV parsing warnings:",
                        results.errors
                    );

                }


                const data =
                    results.data.filter(function (row) {

                        return Object.keys(row).length > 0;

                    });


                if (data.length === 0) {

                    alert(
                        "The CSV file does not contain readable data."
                    );

                    return;

                }


                console.log(
                    "CSV Business Data:",
                    data
                );


                showBusinessDashboard(data);

            },

            error: function (error) {

                console.error(
                    "CSV Error:",
                    error
                );

                alert(
                    "Unable to read the CSV file."
                );

            }

        });


        return;

    }


    // =====================================
    // EXCEL FILE
    // =====================================

    if (
        fileName.endsWith(".xls") ||
        fileName.endsWith(".xlsx")
    ) {

        if (typeof XLSX === "undefined") {

            alert(
                "Excel parser is not loaded. Please refresh the page."
            );

            return;

        }


        const reader =
            new FileReader();


        reader.onload = function (event) {

            try {

                const data =
                    new Uint8Array(
                        event.target.result
                    );


                const workbook =
                    XLSX.read(
                        data,
                        {
                            type: "array"
                        }
                    );


                // =================================
                // FIRST SHEET
                // =================================

                const firstSheetName =
                    workbook.SheetNames[0];


                const worksheet =
                    workbook.Sheets[
                        firstSheetName
                    ];


                const jsonData =
                    XLSX.utils.sheet_to_json(
                        worksheet,
                        {
                            defval: ""
                        }
                    );


                if (
                    jsonData.length === 0
                ) {

                    alert(
                        "The Excel file does not contain readable data."
                    );

                    return;

                }


                console.log(
                    "Excel Business Data:",
                    jsonData
                );


                showBusinessDashboard(
                    jsonData
                );


            } catch (error) {

                console.error(
                    "Excel Error:",
                    error
                );


                alert(
                    "Unable to read the Excel file."
                );

            }

        };


        reader.onerror = function () {

            alert(
                "Unable to read the Excel file."
            );

        };


        reader.readAsArrayBuffer(file);

        return;

    }


    alert(
        "Please upload a CSV or Excel file."
    );

}


function showBusinessUploadError(message) {
    const status = document.getElementById("businessDetectionStatus");
    if (status) {
        status.textContent = message;
        status.setAttribute("role", "alert");
    } else {
        console.warn(message);
    }
}

// =========================================
// CONNECT FILE UPLOAD TO BUSINESS AI
// =========================================

if (fileInput) {

    fileInput.addEventListener(
        "change",
        function () {

            if (
                this.files &&
                this.files.length > 0
            ) {

                const file = this.files[0];
                this.value = "";

                const allowedExtensions = [".csv", ".xls", ".xlsx"];
                const fileName = String(file.name || "").toLowerCase();
                if (!allowedExtensions.some(extension => fileName.endsWith(extension))) {
                    showBusinessUploadError("Please select a CSV or Excel file.");
                    return;
                }
                if (file.size > 50 * 1024 * 1024) {
                    showBusinessUploadError("The selected file exceeds the 50 MB upload limit.");
                    return;
                }

                processBusinessFile(file);

            }

        }
    );

}
// =========================================
// BUSINESS AI — CHART ENGINE
// =========================================

let revenueChartInstance = null;

let ordersChartInstance = null;

let profitChartInstance = null;


// =========================================
// DESTROY OLD CHARTS
// =========================================

function destroyBusinessCharts() {

    if (revenueChartInstance) {

        revenueChartInstance.destroy();

        revenueChartInstance = null;

    }


    if (ordersChartInstance) {

        ordersChartInstance.destroy();

        ordersChartInstance = null;

    }


    if (profitChartInstance) {

        profitChartInstance.destroy();

        profitChartInstance = null;

    }

}


// =========================================
// GET DATE LABEL
// =========================================

function getBusinessDateLabel(value, index) {

    if (!value) {

        return `Record ${index + 1}`;

    }


    const date =
        new Date(value);


    if (!isNaN(date.getTime())) {

        return date.toLocaleDateString(
            undefined,
            {
                month: "short",
                day: "numeric"
            }
        );

    }


    return String(value);

}


// =========================================
// BUILD CHART DATA
// =========================================

function buildBusinessChartData(
    data,
    detected
) {

    const dateColumn =
        detected.date;

    const revenueColumn =
        detected.revenue;

    const profitColumn =
        detected.profit;

    const orderColumn =
        detected.order;
    const orderCountColumn =
        detected.orderCount;


    const labels = [];

    const revenueValues = [];

    const profitValues = [];

    const orderValues = [];
    const seenOrderIds = new Set();


    data.forEach(function (row, index) {

        const label =
            dateColumn
                ? getBusinessDateLabel(
                    row[dateColumn],
                    index
                )
                : `Record ${index + 1}`;


        labels.push(label);


        // Revenue

        revenueValues.push(
            revenueColumn
                ? getBusinessNumericValue(
                    row[revenueColumn]
                )
                : null
        );


        // Profit

        profitValues.push(
            profitColumn
                ? getBusinessNumericValue(
                    row[profitColumn]
                )
                : null
        );


        // Orders

        if (orderColumn) {
            const orderId = row[orderColumn];
            const key = orderId === null || orderId === undefined ? "" : String(orderId).trim();
            if (key && !seenOrderIds.has(key)) {
                seenOrderIds.add(key);
                orderValues.push(1);
            } else {
                orderValues.push(0);
            }
        } else if (orderCountColumn) {
            orderValues.push(getBusinessNumericValue(row[orderCountColumn]));
        } else {
            orderValues.push(null);
        }

    });


    return {
        labels,
        revenueValues,
        profitValues,
        orderValues
    };

}


// =========================================
// CREATE REVENUE CHART
// =========================================

function createRevenueChart(
    chartData
) {

    const canvas =
        document.getElementById(
            "revenueChart"
        );


    if (
        !canvas ||
        typeof Chart === "undefined"
    ) {

        return;

    }


    revenueChartInstance =
        new Chart(
            canvas,
            {

                type: "line",

                data: {

                    labels:
                        chartData.labels,

                    datasets: [

                        {

                            label: "Revenue",

                            data:
                                chartData.revenueValues,

                            borderWidth: 3,

                            tension: 0.35,

                            fill: true,

                            pointRadius: 3,

                            pointHoverRadius: 6

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    interaction: {

                        intersect: false,

                        mode: "index"

                    },

                    plugins: {

                        legend: {

                            display: false

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            grid: {

                                color:
                                    "rgba(148, 163, 184, 0.14)"

                            },

                            ticks: {

                                callback: function (value) {

                                    return Number(value).toLocaleString();

                                }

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


// =========================================
// CREATE ORDERS CHART
// =========================================

function createOrdersChart(
    chartData
) {

    const canvas =
        document.getElementById(
            "ordersChart"
        );


    if (
        !canvas ||
        typeof Chart === "undefined"
    ) {

        return;

    }


    ordersChartInstance =
        new Chart(
            canvas,
            {

                type: "bar",

                data: {

                    labels:
                        chartData.labels,

                    datasets: [

                        {

                            label: "Orders",

                            data:
                                chartData.orderValues,

                            borderRadius: 6,

                            borderWidth: 0

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            display: false

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            ticks: {

                                precision: 0

                            },

                            grid: {

                                color:
                                    "rgba(148, 163, 184, 0.14)"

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


// =========================================
// CREATE PROFIT CHART
// =========================================

function createProfitChart(
    chartData
) {

    const canvas =
        document.getElementById(
            "profitChart"
        );


    if (
        !canvas ||
        typeof Chart === "undefined"
    ) {

        return;

    }


    profitChartInstance =
        new Chart(
            canvas,
            {

                type: "line",

                data: {

                    labels:
                        chartData.labels,

                    datasets: [

                        {

                            label: "Profit",

                            data:
                                chartData.profitValues,

                            borderWidth: 3,

                            tension: 0.35,

                            fill: true,

                            pointRadius: 3,

                            pointHoverRadius: 6

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    interaction: {

                        intersect: false,

                        mode: "index"

                    },

                    plugins: {

                        legend: {

                            display: false

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            grid: {

                                color:
                                    "rgba(148, 163, 184, 0.14)"

                            },

                            ticks: {

                                callback: function (value) {

                                    return Number(value).toLocaleString();

                                }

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


// =========================================
// RENDER BUSINESS CHARTS
// =========================================

function renderBusinessCharts(
    data,
    detected
) {

    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        return;

    }


    if (
        typeof Chart === "undefined"
    ) {

        console.warn(
            "Chart.js is not loaded."
        );

        return;

    }


    destroyBusinessCharts();


    const chartData =
        buildBusinessChartData(
            data,
            detected
        );


    createRevenueChart(
        chartData
    );


    createOrdersChart(
        chartData
    );


    createProfitChart(
        chartData
    );

}
// =========================================
// BUSINESS AI — PROBLEMS DETECTION
// =========================================

function detectBusinessProblems(data, detected) {

    const problems = [];


    if (!Array.isArray(data) || data.length === 0) {
        return problems;
    }


    // =========================================
    // 1. MISSING VALUES
    // =========================================

    let totalCells = 0;
    let missingCells = 0;

    data.forEach(function (row) {

        Object.keys(row).forEach(function (column) {

            totalCells++;

            const value = row[column];

            if (
                value === null ||
                value === undefined ||
                String(value).trim() === ""
            ) {
                missingCells++;
            }

        });

    });


    const missingPercentage =
        totalCells > 0
            ? (missingCells / totalCells) * 100
            : 0;


    if (missingPercentage >= 10) {

        problems.push({

            title: "High Missing Data",

            description:
                `${missingPercentage.toFixed(1)}% of your dataset contains missing values. This may affect the accuracy of your business analysis.`

        });

    }


    // =========================================
    // 2. REVENUE PROBLEM
    // =========================================

    if (detected.revenue) {

        const revenueValues =
            data.map(function (row) {

                return getBusinessNumericValue(
                    row[detected.revenue]
                );

            });


        const positiveRevenue =
            revenueValues.filter(function (value) {

                return value > 0;

            });


        if (positiveRevenue.length === 0) {

            problems.push({

                title: "Revenue Data Issue",

                description:
                    "No positive revenue values were detected in the uploaded dataset."

            });

        }

    } else {

        problems.push({

            title: "Revenue Column Not Detected",

            description:
                "DataLens could not identify a revenue or sales column. Add a revenue, sales, amount, or total column for deeper business analysis."

        });

    }


    // =========================================
    // 3. PROFIT PROBLEM
    // =========================================

    if (detected.profit) {

        let negativeProfitCount = 0;

        let totalProfit = 0;


        data.forEach(function (row) {

            const profit =
                getBusinessNumericValue(
                    row[detected.profit]
                );


            totalProfit += profit;


            if (profit < 0) {

                negativeProfitCount++;

            }

        });


        if (negativeProfitCount > 0) {

            const negativePercentage =
                (negativeProfitCount / data.length) * 100;


            problems.push({

                title: "Negative Profit Detected",

                description:
                    `${negativeProfitCount} record(s) show negative profit. Approximately ${negativePercentage.toFixed(1)}% of your records may represent loss-making transactions.`

            });

        }


        if (
            totalProfit === 0 &&
            data.length > 0
        ) {

            problems.push({

                title: "Zero Overall Profit",

                description:
                    "The total detected profit is zero. Review your costs, pricing, and profit data."

            });

        }

    } else {

        problems.push({

            title: "Profit Column Not Detected",

            description:
                "DataLens could not identify a profit column. Add a profit or net profit field for profitability analysis."

        });

    }


    // =========================================
    // 4. ORDER PROBLEM
    // =========================================

    if (!detected.order) {

        problems.push({

            title: "Order ID Not Detected",

            description:
                "No order or transaction ID was detected. Adding an Order ID will allow DataLens to calculate more accurate order-level metrics."

        });

    }


    // =========================================
    // 5. CUSTOMER PROBLEM
    // =========================================

    if (!detected.customer) {

        problems.push({

            title: "Customer Data Not Detected",

            description:
                "No customer identifier was detected. Customer data can help analyze customer activity and business growth."

        });

    }


    // =========================================
    // 6. DATE PROBLEM
    // =========================================

    if (!detected.date) {

        problems.push({

            title: "Date Column Not Detected",

            description:
                "No date column was detected. Adding dates will allow DataLens to analyze business trends over time."

        });

    }


    // =========================================
    // 7. SMALL DATASET
    // =========================================

    if (data.length < 10) {

        problems.push({

            title: "Small Dataset",

            description:
                `Only ${data.length} record(s) were detected. A larger dataset may provide more reliable business insights.`

        });

    }


    return problems;

}


function createBusinessTextElement(tagName, className, value) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = value === null || value === undefined ? "" : String(value);
    return element;
}

// =========================================
// DISPLAY BUSINESS PROBLEMS
// =========================================

function displayBusinessProblems(
    problems
) {

    const container =
        document.getElementById(
            "businessProblemsList"
        );


    const countElement =
        document.getElementById(
            "businessProblemsCount"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    if (countElement) {

        countElement.textContent =
            `${problems.length} ${
                problems.length === 1
                    ? "Issue"
                    : "Issues"
            }`;

    }


    // =========================================
    // NO PROBLEMS
    // =========================================

    if (problems.length === 0) {

        const successBox =
            document.createElement("div");


        successBox.className =
            "business-no-problems";


        successBox.textContent =
            "✓ No major business data problems were detected in this dataset.";


        container.appendChild(
            successBox
        );


        return;

    }


    // =========================================
    // PROBLEM CARDS
    // =========================================

    problems.forEach(function (problem) {

        const card =
            document.createElement("div");


        card.className =
            "business-problem-card";


        const icon = createBusinessTextElement("div", "business-problem-icon", "!");
        const content = document.createElement("div");
        content.className = "business-problem-content";
        content.appendChild(createBusinessTextElement("h4", "business-problem-title", problem.title));
        content.appendChild(createBusinessTextElement("p", "business-problem-description", problem.description));
        card.append(icon, content);


        container.appendChild(
            card
        );

    });

}


// =========================================
// RUN PROBLEM DETECTION
// =========================================

function runBusinessProblemDetection(
    data,
    detected
) {

    const problems =
        detectBusinessProblems(
            data,
            detected
        );


    displayBusinessProblems(
        problems
    );


    console.log(
        "Business Problems:",
        problems
    );

}

// =========================================
// BUSINESS AI — INSIGHTS ENGINE
// =========================================

function generateBusinessInsights(
    data,
    detected
) {

    const insights = [];


    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        return insights;

    }


    // =========================================
    // REVENUE INSIGHT
    // =========================================

    if (detected.revenue) {

        let totalRevenue = 0;

        data.forEach(function (row) {

            totalRevenue +=
                getBusinessNumericValue(
                    row[detected.revenue]
                );

        });


        if (totalRevenue > 0) {

            insights.push({

                title: "Revenue Performance",

                text:
                    `The dataset contains ${formatBusinessNumber(totalRevenue)} in detected revenue across ${data.length.toLocaleString()} records.`

            });

        }

    }


    // =========================================
    // PROFIT INSIGHT
    // =========================================

    if (
        detected.revenue &&
        detected.profit
    ) {

        let totalRevenue = 0;

        let totalProfit = 0;


        data.forEach(function (row) {

            totalRevenue +=
                getBusinessNumericValue(
                    row[detected.revenue]
                );


            totalProfit +=
                getBusinessNumericValue(
                    row[detected.profit]
                );

        });


        if (totalRevenue > 0) {

            const margin =
                (totalProfit / totalRevenue) * 100;


            insights.push({

                title: "Profit Margin",

                text:
                    `The detected profit margin is approximately ${margin.toFixed(1)}% based on total revenue and profit.`

            });

        }

    }


    // =========================================
    // ORDER INSIGHT
    // =========================================

    if (detected.order) {

        const uniqueOrders =
            new Set();


        data.forEach(function (row) {

            const value =
                row[detected.order];


            if (
                value !== undefined &&
                value !== null &&
                String(value).trim() !== ""
            ) {

                uniqueOrders.add(
                    String(value).trim()
                );

            }

        });


        insights.push({

            title: "Order Activity",

            text:
                `${uniqueOrders.size.toLocaleString()} unique orders were detected in the uploaded dataset.`

        });

    } else {

        insights.push({

            title: "Record Activity",

            text:
                `${data.length.toLocaleString()} business records were analyzed from the uploaded dataset.`

        });

    }


    // =========================================
    // CUSTOMER INSIGHT
    // =========================================

    if (detected.customer) {

        const customers =
            new Set();


        data.forEach(function (row) {

            const value =
                row[detected.customer];


            if (
                value !== undefined &&
                value !== null &&
                String(value).trim() !== ""
            ) {

                customers.add(
                    String(value).trim()
                );

            }

        });


        if (customers.size > 0) {

            insights.push({

                title: "Customer Base",

                text:
                    `${customers.size.toLocaleString()} unique customers were identified in the dataset.`

            });

        }

    }


    // =========================================
    // DATE INSIGHT
    // =========================================

    if (detected.date) {

        insights.push({

            title: "Time-Based Analysis",

            text:
                "A date field was detected, allowing DataLens to analyze business performance over time."

        });

    }


    // =========================================
    // DATASET SIZE
    // =========================================

    if (data.length >= 100) {

        insights.push({

            title: "Dataset Coverage",

            text:
                `The dataset contains ${data.length.toLocaleString()} records, providing a substantial amount of data for business analysis.`

        });

    }


    return insights;

}


// =========================================
// DISPLAY AI INSIGHTS
// =========================================

function displayBusinessInsights(
    insights
) {

    const container =
        document.getElementById(
            "businessInsightsList"
        );


    if (!container) {

        return;

    }


    container.innerHTML = "";


    if (insights.length === 0) {

        container.innerHTML = `

            <div class="business-insight-card">

                <div class="business-insight-icon">
                    ✦
                </div>

                <div class="business-insight-content">

                    <h4 class="business-insight-title">
                        Not Enough Data
                    </h4>

                    <p class="business-insight-text">
                        DataLens needs more recognizable
                        business fields to generate useful
                        insights.
                    </p>

                </div>

            </div>

        `;

        return;

    }


    insights.forEach(function (insight) {

        const card =
            document.createElement("div");


        card.className =
            "business-insight-card";


        const icon = createBusinessTextElement("div", "business-insight-icon", "✦");
        const content = document.createElement("div");
        content.className = "business-insight-content";
        content.appendChild(createBusinessTextElement("h4", "business-insight-title", insight.title));
        content.appendChild(createBusinessTextElement("p", "business-insight-text", insight.text));
        card.append(icon, content);


        container.appendChild(card);

    });

}


// =========================================
// RUN AI INSIGHTS
// =========================================

function runBusinessInsights(
    data,
    detected
) {

    const insights =
        generateBusinessInsights(
            data,
            detected
        );


    displayBusinessInsights(
        insights
    );


    console.log(
        "Business AI Insights:",
        insights
    );

}
// =========================================
// BUSINESS AI — SMART RECOMMENDATIONS
// =========================================

function generateBusinessRecommendations(
    data,
    detected
) {

    const recommendations = [];


    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        return recommendations;

    }


    // =========================================
    // MISSING DATA
    // =========================================

    let totalCells = 0;

    let missingCells = 0;


    data.forEach(function (row) {

        Object.keys(row).forEach(function (column) {

            totalCells++;

            const value = row[column];

            if (
                value === null ||
                value === undefined ||
                String(value).trim() === ""
            ) {

                missingCells++;

            }

        });

    });


    const missingPercentage =
        totalCells > 0
            ? (missingCells / totalCells) * 100
            : 0;


    if (missingPercentage >= 10) {

        recommendations.push({

            title: "Clean Missing Data",

            text:
                `Approximately ${missingPercentage.toFixed(1)}% of your dataset contains missing values. Clean incomplete records before making important business decisions.`

        });

    }


    // =========================================
    // PROFIT RECOMMENDATION
    // =========================================

    if (detected.profit) {

        let negativeProfitCount = 0;


        data.forEach(function (row) {

            const profit =
                getBusinessNumericValue(
                    row[detected.profit]
                );


            if (profit < 0) {

                negativeProfitCount++;

            }

        });


        if (negativeProfitCount > 0) {

            recommendations.push({

                title: "Review Loss-Making Transactions",

                text:
                    `${negativeProfitCount} record(s) contain negative profit. Review pricing, costs, discounts, and transaction-level expenses for these records.`

            });

        }

    } else {

        recommendations.push({

            title: "Add Profit Data",

            text:
                "Add a profit or net profit column to measure profitability and identify loss-making transactions."

        });

    }


    // =========================================
    // REVENUE RECOMMENDATION
    // =========================================

    if (!detected.revenue) {

        recommendations.push({

            title: "Add Revenue Data",

            text:
                "Add a revenue, sales, amount, or total column so DataLens can calculate revenue performance."

        });

    }


    // =========================================
    // ORDER RECOMMENDATION
    // =========================================

    if (!detected.order) {

        recommendations.push({

            title: "Track Order IDs",

            text:
                "Use a unique Order ID or Transaction ID to improve order counting and transaction-level analysis."

        });

    }


    // =========================================
    // CUSTOMER RECOMMENDATION
    // =========================================

    if (!detected.customer) {

        recommendations.push({

            title: "Track Customer Data",

            text:
                "Adding a Customer ID or customer identifier will allow deeper customer analysis."

        });

    }


    // =========================================
    // DATE RECOMMENDATION
    // =========================================

    if (!detected.date) {

        recommendations.push({

            title: "Add Transaction Dates",

            text:
                "Adding a date field will allow DataLens to identify trends and compare business performance over time."

        });

    }


    // =========================================
    // DATASET SIZE
    // =========================================

    if (data.length < 10) {

        recommendations.push({

            title: "Collect More Data",

            text:
                `Only ${data.length} record(s) were detected. Uploading more historical records can provide stronger business insights.`

        });

    }


    // =========================================
    // GENERAL RECOMMENDATION
    // =========================================

    if (recommendations.length === 0) {

        recommendations.push({

            title: "Continue Monitoring Performance",

            text:
                "Your dataset contains the main business fields required for analysis. Continue monitoring revenue, orders, profit, and customer trends regularly."

        });

    }


    return recommendations;

}


// =========================================
// DISPLAY RECOMMENDATIONS
// =========================================

function displayBusinessRecommendations(
    recommendations
) {

    const container =
        document.getElementById(
            "businessRecommendationsList"
        );


    if (!container) {

        return;

    }


    container.innerHTML = "";


    recommendations.forEach(
        function (recommendation) {

            const card =
                document.createElement("div");


            card.className =
                "business-recommendation-card";


            const icon = createBusinessTextElement("div", "business-recommendation-icon", "✓");
            const content = document.createElement("div");
            content.className = "business-recommendation-content";
            content.appendChild(createBusinessTextElement("h4", "business-recommendation-title", recommendation.title));
            content.appendChild(createBusinessTextElement("p", "business-recommendation-text", recommendation.text));
            card.append(icon, content);


            container.appendChild(card);

        }
    );

}


// =========================================
// RUN RECOMMENDATIONS
// =========================================

function runBusinessRecommendations(
    data,
    detected
) {

    const recommendations =
        generateBusinessRecommendations(
            data,
            detected
        );


    displayBusinessRecommendations(
        recommendations
    );


    console.log(
        "Business Recommendations:",
        recommendations
    );

}
// =========================================
// BUSINESS AI — HEALTH SCORE ENGINE
// =========================================

function calculateBusinessHealth(
    data,
    detected
) {

    let score = 100;

    const factors = [];


    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        return {
            score: 0,
            status: "No Data",
            title: "No business data available",
            description: "Upload a valid dataset to calculate business health.",
            factors: []
        };

    }


    // =========================================
    // DATA QUALITY
    // =========================================

    let totalCells = 0;

    let missingCells = 0;


    data.forEach(function (row) {

        Object.keys(row).forEach(function (column) {

            totalCells++;

            const value = row[column];

            if (
                value === null ||
                value === undefined ||
                String(value).trim() === ""
            ) {

                missingCells++;

            }

        });

    });


    const missingPercentage =
        totalCells > 0
            ? (missingCells / totalCells) * 100
            : 0;


    let dataQualityScore = 100;

    if (missingPercentage >= 30) {

        dataQualityScore = 40;

    } else if (missingPercentage >= 20) {

        dataQualityScore = 55;

    } else if (missingPercentage >= 10) {

        dataQualityScore = 70;

    } else if (missingPercentage > 0) {

        dataQualityScore = 90;

    }


    factors.push({
        name: "Data Quality",
        score: dataQualityScore
    });


    // =========================================
    // BUSINESS FIELDS
    // =========================================

    let fieldCount = 0;

    const importantFields = [
        "revenue",
        "profit",
        "order",
        "customer",
        "date"
    ];


    importantFields.forEach(function (field) {

        if (detected[field]) {

            fieldCount++;

        }

    });


    const fieldScore =
        Math.round(
            (fieldCount / importantFields.length) * 100
        );


    factors.push({
        name: "Business Data",
        score: fieldScore
    });


    // =========================================
    // PROFITABILITY
    // =========================================

    let profitabilityScore = 50;


    if (
        detected.revenue &&
        detected.profit
    ) {

        let revenue = 0;

        let profit = 0;

        let negativeProfitRows = 0;


        data.forEach(function (row) {

            const revenueValue =
                getBusinessNumericValue(
                    row[detected.revenue]
                );

            const profitValue =
                getBusinessNumericValue(
                    row[detected.profit]
                );


            revenue += revenueValue;

            profit += profitValue;


            if (profitValue < 0) {

                negativeProfitRows++;

            }

        });


        if (revenue > 0) {

            const margin =
                (profit / revenue) * 100;


            if (margin >= 20) {

                profitabilityScore = 100;

            } else if (margin >= 10) {

                profitabilityScore = 85;

            } else if (margin >= 5) {

                profitabilityScore = 70;

            } else if (margin >= 0) {

                profitabilityScore = 55;

            } else {

                profitabilityScore = 30;

            }

        }


        if (
            negativeProfitRows >
            data.length * 0.25
        ) {

            profitabilityScore =
                Math.min(
                    profitabilityScore,
                    40
                );

        }

    }


    factors.push({
        name: "Profitability",
        score: profitabilityScore
    });


    // =========================================
    // DATASET SIZE
    // =========================================

    let coverageScore = 100;


    if (data.length < 10) {

        coverageScore = 40;

    } else if (data.length < 50) {

        coverageScore = 65;

    } else if (data.length < 100) {

        coverageScore = 80;

    }


    factors.push({
        name: "Data Coverage",
        score: coverageScore
    });


    // =========================================
    // FINAL SCORE
    // =========================================

    score =
        Math.round(
            (
                dataQualityScore +
                fieldScore +
                profitabilityScore +
                coverageScore
            ) / 4
        );


    let status = "";

    let title = "";

    let description = "";


    if (score >= 85) {

        status = "Excellent";

        title =
            "Your business data looks strong";

        description =
            "The dataset contains strong business information with good data quality and profitability indicators.";

    } else if (score >= 70) {

        status = "Good";

        title =
            "Your business is performing well";

        description =
            "The dataset shows a generally healthy picture, although some areas may still need attention.";

    } else if (score >= 50) {

        status = "Needs Attention";

        title =
            "Some areas need improvement";

        description =
            "Data quality, profitability, or business information may require attention before making important decisions.";

    } else {

        status = "Critical";

        title =
            "Immediate attention recommended";

        description =
            "The dataset contains significant issues that should be reviewed before relying on the analysis.";

    }


    return {
        score,
        status,
        title,
        description,
        factors
    };

}


// =========================================
// DISPLAY HEALTH SCORE
// =========================================

function displayBusinessHealth(
    health
) {

    const scoreElement =
        document.getElementById(
            "businessHealthScore"
        );

    const statusElement =
        document.getElementById(
            "businessHealthStatus"
        );

    const titleElement =
        document.getElementById(
            "businessHealthTitle"
        );

    const descriptionElement =
        document.getElementById(
            "businessHealthDescription"
        );

    const factorsContainer =
        document.getElementById(
            "businessHealthFactors"
        );


    if (scoreElement) {

        scoreElement.textContent =
            health.score;

    }


    if (statusElement) {

        statusElement.textContent =
            health.status;

    }


    if (titleElement) {

        titleElement.textContent =
            health.title;

    }


    if (descriptionElement) {

        descriptionElement.textContent =
            `${health.description} This is a heuristic estimate based on available data quality and detected business fields; it is not an audited or objectively verified business-performance rating.`;

    }


    if (
        factorsContainer &&
        Array.isArray(health.factors)
    ) {

        factorsContainer.innerHTML = "";


        health.factors.forEach(
            function (factor) {

                const card =
                    document.createElement("div");


                card.className =
                    "health-factor-card";


                const top = document.createElement("div");
                top.className = "health-factor-top";
                top.appendChild(createBusinessTextElement("span", "health-factor-name", factor.name));
                top.appendChild(createBusinessTextElement("span", "health-factor-score", `${Number(factor.score) || 0}%`));

                const bar = document.createElement("div");
                bar.className = "health-factor-bar";
                const progress = document.createElement("div");
                progress.className = "health-factor-progress";
                const safeScore = Math.max(0, Math.min(100, Number(factor.score) || 0));
                progress.style.width = `${safeScore}%`;
                bar.appendChild(progress);
                card.append(top, bar);


                factorsContainer.appendChild(card);

            }
        );

    }

}


// =========================================
// RUN HEALTH ANALYSIS
// =========================================

function runBusinessHealthAnalysis(
    data,
    detected
) {

    const health =
        calculateBusinessHealth(
            data,
            detected
        );


    displayBusinessHealth(
        health
    );


    console.log(
        "Business Health:",
        health
    );

}
// =========================================
// REVENUE & PERFORMANCE ANALYSIS NAVIGATION
// =========================================

const revenueAnalysisNext = document.getElementById(
    "revenueAnalysisNext"
);

if (revenueAnalysisNext) {
    revenueAnalysisNext.addEventListener("click", function () {
        const revenueChartsSection = document.querySelector(
            ".business-charts-section"
        );

        if (revenueChartsSection) {
            revenueChartsSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else {
            console.warn(
                "Revenue & Performance Analysis section was not found."
            );
        }
    });
}