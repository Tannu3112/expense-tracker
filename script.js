const addBtn = document.getElementById("addBtn");
const amount = document.getElementById("amount");
const list = document.getElementById("list");
const binList = document.getElementById("binList");
const toggleBin = document.getElementById("toggleBin");
const balance = document.getElementById("balance");
const incomeBtn = document.getElementById("incomeBtn");
const incomeAmount = document.getElementById("incomeAmount");
const category = document.getElementById("category");

const themeColor = document.getElementById("themeColor");
const fontSelector = document.getElementById("fontSelector");
const themeToggle = document.getElementById("themeToggle");

let expenses = [];
let bin = [];
let incomeTotal = 0;
let visible = false;

// COLOR MAP
const categoryColors = {
    Food: "#FF6B6B",
    Travel: "#4D96FF",
    Shopping: "#FFD93D",
    Bills: "#6BCB77",
    Entertainment: "#B983FF"
};

// LOAD
expenses = JSON.parse(localStorage.getItem("expenses")) || [];
bin = JSON.parse(localStorage.getItem("bin")) || [];
incomeTotal = Number(localStorage.getItem("incomeTotal")) || 0;

// SAVE
function save() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
    localStorage.setItem("bin", JSON.stringify(bin));
    localStorage.setItem("incomeTotal", incomeTotal);
}

// BALANCE
function getExpenseTotal() {
    return expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

function updateUI() {
    balance.innerText = "₹" + (incomeTotal - getExpenseTotal());
}

// PIE CHART
const pieChart = new Chart(document.getElementById("expenseChart"), {
    type: "pie",
    data: {
        labels: [],
        datasets: [{
            data: [],
            backgroundColor: [],
            borderColor: "#000",
            borderWidth: 2
        }]
    }
});

function updatePie() {
    let data = {};
    let colors = [];

    expenses.forEach(e => {
        const key = `${e.category} - ${e.subcategory}`;
        data[key] = (data[key] || 0) + Number(e.amount);
    });

    const labels = Object.keys(data);

    labels.forEach(l => {
        colors.push(categoryColors[l.split(" - ")[0]] || "#999");
    });

    pieChart.data.labels = labels;
    pieChart.data.datasets[0].data = Object.values(data);
    pieChart.data.datasets[0].backgroundColor = colors;
    pieChart.update();
}

// MONTH CHART
const monthChart = new Chart(document.getElementById("monthChart"), {
    type: "bar",
    data: {
        labels: [],
        datasets: [{
            label: "Monthly Expenses",
            data: []
        }]
    }
});

function updateMonth() {
    let months = {};

    expenses.forEach(e => {
        let m = new Date(e.id).toLocaleString('default', { month: 'short' });
        months[m] = (months[m] || 0) + Number(e.amount);
    });

    monthChart.data.labels = Object.keys(months);
    monthChart.data.datasets[0].data = Object.values(months);
    monthChart.update();
}

// RENDER
function render() {
    list.innerHTML = "";

    expenses.forEach(e => {
        let li = document.createElement("li");

        li.innerHTML = `${e.category} - ${e.subcategory} - ₹${e.amount} <button>X</button>`;

        li.querySelector("button").onclick = () => {
            bin.push(e);
            expenses = expenses.filter(x => x.id !== e.id);
            save();
            render();
            renderBin();
            updateUI();
            updatePie();
            updateMonth();
        };

        list.appendChild(li);
    });
}

// BIN
function renderBin() {
    binList.innerHTML = "";

    bin.forEach(e => {
        let li = document.createElement("li");

        li.innerHTML = `
            ${e.category} - ${e.subcategory} - ₹${e.amount}
            <button>Restore</button>
            <button>Delete</button>
        `;

        li.querySelectorAll("button")[0].onclick = () => {
            expenses.push(e);
            bin = bin.filter(x => x.id !== e.id);
            save();
            render();
            renderBin();
            updateUI();
            updatePie();
            updateMonth();
        };

        li.querySelectorAll("button")[1].onclick = () => {
            bin = bin.filter(x => x.id !== e.id);
            save();
            renderBin();
        };

        binList.appendChild(li);
    });
}

// ADD EXPENSE
addBtn.onclick = () => {
    const amt = Number(amount.value);
    const subcat = document.getElementById("subcategory").value;

    if (isNaN(amt) || amt <= 0) return alert("Enter valid amount");
    if (!subcat.trim()) return alert("Enter subcategory");

    expenses.push({
        id: Date.now(),
        amount: amt,
        category: category.value,
        subcategory: subcat
    });

    save();
    render();
    updateUI();
    updatePie();
    updateMonth();

    amount.value = "";
    document.getElementById("subcategory").value = "";
};

// INCOME
incomeBtn.onclick = () => {
    let inc = Number(incomeAmount.value);
    if (!inc || inc <= 0) return;

    incomeTotal += inc;
    save();
    updateUI();
    incomeAmount.value = "";
};

// BIN TOGGLE
toggleBin.onclick = () => {
    visible = !visible;
    binList.style.display = visible ? "block" : "none";
};

// THEME
themeColor.onchange = () => {
    document.querySelectorAll("button").forEach(b => b.style.background = themeColor.value);
};

fontSelector.onchange = () => {
    document.body.style.fontFamily = fontSelector.value;
};

themeToggle.onclick = () => {
    document.body.classList.toggle("dark");
};

// INIT
render();
renderBin();
updateUI();
updatePie();
updateMonth();
binList.style.display = "none";