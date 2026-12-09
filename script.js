
/* =====================================
   SMART FOG WATER HARVESTING
   Main JavaScript
===================================== */

const FogHarvest = {

  language: localStorage.getItem("fh-language") || "en",

  // Language system
  translations: {
    en: {
      home: "Home",
      dashboard: "Dashboard",
      process: "Process",
      farm: "Farm Zones",
      devices: "Devices",
      sensors: "Sensors",
      analytics: "Analytics",
      database: "Database",
      about: "About Project",
      title: "Smart Fog Water Harvesting",
      subtitle: "Turning Fog into Water, Turning Water into Life",
      refresh: "Refresh Data",
      equal: "Distribute Equally",
      add: "Add Zone",
      export: "Export CSV",
      open: "Open",
      closed: "Closed",
      demo: "Educational Demo",
      warning: "Demo values only. No real sensors or machines are connected."
    },

    hi: {
      home: "होम",
      dashboard: "डैशबोर्ड",
      process: "प्रक्रिया",
      farm: "खेत के ज़ोन",
      devices: "उपकरण",
      sensors: "सेंसर",
      analytics: "विश्लेषण",
      database: "डेटाबेस",
      about: "परियोजना के बारे में",
      title: "स्मार्ट फॉग वाटर हार्वेस्टिंग",
      subtitle: "कोहरे से पानी, पानी से जीवन",
      refresh: "डेटा अपडेट करें",
      equal: "बराबर बाँटें",
      add: "ज़ोन जोड़ें",
      export: "CSV डाउनलोड",
      open: "चालू",
      closed: "बंद",
      demo: "शैक्षिक डेमो",
      warning: "ये केवल डेमो मान हैं। कोई वास्तविक सेंसर या मशीन जुड़ी नहीं है।"
    }
  },

  // Change website language
  setLanguage(lang) {
    this.language = lang;
    localStorage.setItem("fh-language", lang);

    document.querySelectorAll("[data-key]").forEach(element => {
      const key = element.dataset.key;
      const value = this.translations[lang][key];

      if (value) {
        element.textContent = value;
      }
    });

    document.documentElement.lang = lang;

    const button = document.getElementById("languageButton");

    if (button) {
      button.textContent = lang === "en" ? "हिन्दी" : "English";
    }
  },

  toggleLanguage() {
    const next = this.language === "en" ? "hi" : "en";
    this.setLanguage(next);
  },

  // Simulated sensor values
  getSensorData() {
    return {
      humidity: Math.floor(65 + Math.random() * 25),
      temperature: Math.floor(20 + Math.random() * 12),
      tank: Math.floor(40 + Math.random() * 55),
      soil: Math.floor(30 + Math.random() * 45),
      fog: Math.floor(45 + Math.random() * 50)
    };
  },

  // Update dashboard
  refreshDashboard() {
    const data = this.getSensorData();

    const elements = {
      humidity: data.humidity + "%",
      temperature: data.temperature + "°C",
      tank: data.tank + "%",
      soil: data.soil + "%",
      fog: data.fog + "%"
    };

    Object.keys(elements).forEach(key => {
      const element = document.getElementById(key);

      if (element) {
        element.textContent = elements[key];
      }
    });

    this.saveRecord(data);
    this.notify("Demo readings updated successfully!");
  },

  // Notification
  notify(message) {
    let box = document.getElementById("fh-notification");

    if (!box) {
      box = document.createElement("div");
      box.id = "fh-notification";

      Object.assign(box.style, {
        position: "fixed",
        bottom: "25px",
        right: "20px",
        background: "#087bca",
        color: "white",
        padding: "14px 20px",
        borderRadius: "10px",
        zIndex: "9999",
        boxShadow: "0 0 20px #087bca66"
      });

      document.body.appendChild(box);
    }

    box.textContent = message;
    box.style.display = "block";

    clearTimeout(this.noticeTimer);

    this.noticeTimer = setTimeout(() => {
      box.style.display = "none";
    }, 2500);
  },

  // Save demo records locally
  saveRecord(data) {
    let records = JSON.parse(
      localStorage.getItem("fh-records") || "[]"
    );

    records.unshift({
      time: new Date().toLocaleString(),
      humidity: data.humidity,
      temperature: data.temperature,
      tank: data.tank,
      soil: data.soil
    });

    records = records.slice(0, 100);

    localStorage.setItem(
      "fh-records",
      JSON.stringify(records)
    );
  },

  // Export CSV
  exportCSV() {
    const records = JSON.parse(
      localStorage.getItem("fh-records") || "[]"
    );

    if (!records.length) {
      this.notify("No records available!");
      return;
    }

    const headers = [
      "Time",
      "Humidity",
      "Temperature",
      "Tank Level",
      "Soil Moisture"
    ];

    const rows = records.map(r => [
      r.time,
      r.humidity,
      r.temperature,
      r.tank,
      r.soil
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row.map(value =>
          '"' + String(value).replaceAll('"', '""') + '"'
        ).join(",")
      ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "fog-harvesting-records.csv";
    link.click();

    URL.revokeObjectURL(url);
    this.notify("CSV downloaded!");
  },

  // Clear local records
  clearRecords() {
    if (confirm("Are you sure you want to clear demo records?")) {
      localStorage.removeItem("fh-records");
      this.notify("Demo records cleared!");
    }
  },

  // Irrigation zone data
  getZones() {
    return JSON.parse(
      localStorage.getItem("fh-zones") ||
      JSON.stringify([
        { name: "Zone A", share: 40, active: true },
        { name: "Zone B", share: 35, active: true },
        { name: "Zone C", share: 25, active: true }
      ])
    );
  },

  saveZones(zones) {
    localStorage.setItem("fh-zones", JSON.stringify(zones));
  },

  // Add a farm zone
  addZone() {
    const zones = this.getZones();

    zones.push({
      name: "Zone " + String.fromCharCode(65 + zones.length),
      share: 0,
      active: true
    });

    this.saveZones(zones);
    this.renderZones();
    this.notify("New demo zone added!");
  },

  // Equal distribution
  distributeEqually() {
    const zones = this.getZones();
    const active = zones.filter(z => z.active);

    if (!active.length) {
      this.notify("No active zones!");
      return;
    }

    const share = Math.floor(100 / active.length);
    let remainder = 100 - share * active.length;

    active.forEach((zone, index) => {
      zone.share = share + (index === 0 ? remainder : 0);
    });

    this.saveZones(zones);
    this.renderZones();
    this.notify("Demo allocation updated!");
  },

  // Display farm zones
  renderZones() {
    const container = document.getElementById("zones");

    if (!container) return;

    const zones = this.getZones();

    container.innerHTML = zones.map((zone, index) => `
      <div style="
        background:#0c1b30;
        padding:18px;
        border:1px solid #164d7c;
        border-radius:12px;
        margin:12px 0;
      ">
        <h3 style="color:#29a9ff">${zone.name}</h3>

        <p style="color:#a5bdd8">
          Allocation: ${zone.share}%
        </p>

        <input type="range"
          min="0" max="100"
          value="${zone.share}"
          onchange="FogHarvest.changeZone(${index},this.value)"
          style="width:100%;accent-color:#29a9ff">

        <button onclick="FogHarvest.toggleZone(${index})">
          ${zone.active ? "Close demo zone" : "Open demo zone"}
        </button>
      </div>
    `).join("");
  },

  changeZone(index, value) {
    const zones = this.getZones();

    if (!zones[index]) return;

    zones[index].share = Number(value);
    this.saveZones(zones);
    this.renderZones();
  },

  toggleZone(index) {
    const zones = this.getZones();

    if (!zones[index]) return;

    zones[index].active = !zones[index].active;
    this.saveZones(zones);
    this.renderZones();
  },

  // Initialize
  init() {
    this.setLanguage(this.language);
    this.renderZones();

    document.querySelectorAll("[data-action]").forEach(button => {
      const action = button.dataset.action;

      if (typeof this[action] === "function") {
        button.addEventListener("click", () => this[action]());
      }
    });
  }
};

// Start website scripts
document.addEventListener("DOMContentLoaded", () => {
  FogHarvest.init();
});

// Global language button support
function toggleLanguage() {
  FogHarvest.toggleLanguage();
}

