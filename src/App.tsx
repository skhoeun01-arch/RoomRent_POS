import React, { useState, useMemo } from "react";
import {
  Home,
  BedDouble,
  FileText,
  Settings,
  Plus,
  Printer,
  Download,
  Calculator,
  Trash2,
  Edit,
  X,
  Lock,
  LogIn,
  AlertCircle,
  FileDown,
  Copy,
  CloudUpload,
  FileImage,
} from "lucide-react";

// ============================================================================
// ⚠️ ចំណុចសំខាន់ (CONFIGURATION)
// សូម Paste នូវ Web App URL ដែលអ្នកទទួលបានពី Google Apps Script នៅទីនេះ
// ============================================================================
const GOOGLE_APP_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyx7A-2eEscMQfyPrt2QYcBGCV-PsXoBXCJkuCpH3yGly6w65t8uO9ABTgLAgoW2xFQ/exec";

// --- អនុគមន៍សម្រាប់ទាញយកបណ្ណាល័យ html2canvas ដោយស្វ័យប្រវត្តិ ---
const loadHtml2Canvas = () => {
  return new Promise((resolve, reject) => {
    if (window.html2canvas) {
      resolve(window.html2canvas);
      return;
    }
    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
    script.onload = () => resolve(window.html2canvas);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

// --- ទម្រង់វិក័យបត្រ (Invoice Template) ---
const InvoiceTemplate = ({ inv, rates }) => {
  if (!inv) return null;
  return (
    <div className="w-full bg-white text-[13px] leading-tight text-black p-4 sm:p-8">
      <div className="text-center mb-6 border-b-2 border-black pb-3">
        <h1 className="text-xl sm:text-2xl font-bold mb-1">
          វិក័យបត្រទូទាត់ប្រាក់
        </h1>
        <p className="text-gray-600 text-xs sm:text-sm">INVOICE</p>
      </div>

      <div className="flex justify-between mb-6">
        <div className="space-y-1.5">
          <p>
            <strong>បន្ទប់ (Room):</strong>{" "}
            <span className="text-lg font-bold ml-1">{inv.roomNumber}</span>
          </p>
          <p>
            <strong>អ្នកជួល (Name):</strong> {inv.tenantName}
          </p>
          {inv.startDate && (
            <p>
              <strong>ថ្ងៃចូលស្នាក់នៅ (Move-in):</strong> {inv.startDate}
            </p>
          )}
        </div>
        <div className="text-right space-y-1.5">
          <p>
            <strong>លេខវិក័យបត្រ:</strong> {inv.id}
          </p>
          <p>
            <strong>កាលបរិច្ឆេទ:</strong> {inv.date}
          </p>
          <p>
            <strong>ប្រចាំខែ:</strong>{" "}
            <span className="font-bold">{inv.month}</span>
          </p>
        </div>
      </div>

      <table className="w-full mb-4 border-collapse">
        <thead>
          <tr className="border-b-2 border-black">
            <th className="text-left py-2 font-bold w-1/2">
              បរិយាយ (Description)
            </th>
            <th className="text-right py-2 font-bold">បរិមាណ (Qty)</th>
            <th className="text-right py-2 font-bold">សរុប (Amount)</th>
          </tr>
        </thead>
        <tbody className="border-b-2 border-black">
          <tr className="border-b border-gray-200">
            <td className="py-3">ថ្លៃឈ្នួលបន្ទប់ (Rent)</td>
            <td className="text-right py-3">1</td>
            <td className="text-right py-3 font-bold">
              ${inv.rentUSD.toFixed(2)}
            </td>
          </tr>
          <tr className="border-b border-gray-200">
            <td className="py-3">
              ថ្លៃទឹក (Water) <br />
              <span className="text-[11px] text-gray-500 font-normal">
                លេខចាស់: {inv.waterOld} | លេខថ្មី: {inv.waterNew} ({rates.water}
                $/ម៣)
              </span>
            </td>
            <td className="text-right py-3">{inv.waterUsage.toFixed(2)} ម៣</td>
            <td className="text-right py-3 font-bold">
              ${inv.waterTotalUSD.toFixed(2)}
            </td>
          </tr>
          <tr className="border-b border-transparent">
            <td className="py-3">ថ្លៃសម្រាម (Garbage)</td>
            <td className="text-right py-3">1 ខែ</td>
            <td className="text-right py-3 font-bold">
              ${inv.garbageTotalUSD.toFixed(2)}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="flex justify-end mt-2">
        <div className="w-full sm:w-2/3 border-t-2 border-black pt-3">
          <div className="flex justify-between py-2 font-bold text-xl bg-gray-100 px-3 rounded mb-1 border border-gray-300">
            <span>សរុបជាដុល្លារ:</span>
            <span>${inv.grandTotalUSD}</span>
          </div>
          <div className="flex justify-between py-1.5 font-normal text-gray-600 px-3 text-[13px]">
            <span>សរុបប្រហែល (Riel):</span>
            <span>{inv.grandTotalRiel} ៛</span>
          </div>
        </div>
      </div>

      {/* --- ផ្នែក Footer (លេខទូរសព្ទ និង QR Code) --- */}
      <div className="mt-6 flex flex-col items-center text-center text-xs text-gray-800 space-y-1">
        <p className="font-bold text-sm text-black">សូមអរគុណ! (Thank You!)</p>
        <p className="font-bold text-[13px]">
          លេខទូរសព្ទទំនាក់ទំនង : 096 49 777 05
        </p>

        {/* កន្លែងដាក់រូប QR Code */}
        <div className="mt-2 mb-1 p-1 bg-white border border-gray-300 rounded shadow-sm inline-block">
          <img
            // ⚠️ សូមជំនួស URL ខាងក្រោមនេះ ដោយ URL រូបភាព QR ធនាគារកាណាឌីយ៉ារបស់អ្នក
            src="https://drive.google.com/file/d/16yVqD_n9u8Mp4P5dCvoDMnj1svrYm9XA/view?usp=drive_link"
            alt="QR Code Payment"
            className="w-24 h-24 object-contain"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://placehold.co/150x150?text=QR+Code";
            }}
          />
        </div>

        <p className="font-bold text-blue-800 text-[13px]">
          ស្កេនទីនេះដើម្បីបង់ប្រាក់
        </p>
      </div>
    </div>
  );
};

export default function App() {
  // --- ផ្នែក Login ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState(false);
  const SECRET_PASSWORD = "123";

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === SECRET_PASSWORD) {
      setIsAuthenticated(true);
      setLoginError(false);
    } else {
      setLoginError(true);
    }
  };

  // --- State របស់ App ---
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSyncing, setIsSyncing] = useState(false);

  const [rates, setRates] = useState({
    water: 0.35,
    garbage: 1.5,
    exchangeRate: 4000,
  });

  const [rooms, setRooms] = useState([
    {
      id: 1,
      number: "A01",
      price: 50,
      tenantName: "សុខ សាន្ត",
      startDate: "2023-01-15",
      status: "occupied",
    },
    {
      id: 2,
      number: "A02",
      price: 60,
      tenantName: "",
      startDate: "",
      status: "available",
    },
    {
      id: 3,
      number: "B01",
      price: 50,
      tenantName: "ចាន់ ធី",
      startDate: "2023-05-01",
      status: "occupied",
    },
  ]);

  const [invoices, setInvoices] = useState([]);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [invoiceToPrint, setInvoiceToPrint] = useState(null);
  const [captureInvoice, setCaptureInvoice] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form States
  const [roomForm, setRoomForm] = useState({
    number: "",
    price: "",
    tenantName: "",
    startDate: "",
  });
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [billingData, setBillingData] = useState({
    roomId: "",
    month: new Date().toISOString().slice(0, 7),
    waterOld: "",
    waterNew: "",
  });

  // --- មុខងារបន្ទប់ ---
  const handleSaveRoom = (e) => {
    e.preventDefault();
    if (!roomForm.number || !roomForm.price) return;

    if (editingRoomId) {
      setRooms(
        rooms.map((r) =>
          r.id === editingRoomId
            ? {
                ...r,
                number: roomForm.number,
                price: parseFloat(roomForm.price),
                tenantName: roomForm.tenantName,
                startDate: roomForm.startDate,
                status: roomForm.tenantName ? "occupied" : "available",
              }
            : r
        )
      );
      setEditingRoomId(null);
    } else {
      setRooms([
        ...rooms,
        {
          id: Date.now(),
          number: roomForm.number,
          price: parseFloat(roomForm.price),
          tenantName: roomForm.tenantName,
          startDate: roomForm.startDate,
          status: roomForm.tenantName ? "occupied" : "available",
        },
      ]);
    }
    setRoomForm({ number: "", price: "", tenantName: "", startDate: "" });
  };
  const handleEditClick = (room) => {
    setEditingRoomId(room.id);
    setRoomForm({
      number: room.number,
      price: room.price,
      tenantName: room.tenantName || "",
      startDate: room.startDate || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleCancelEdit = () => {
    setEditingRoomId(null);
    setRoomForm({ number: "", price: "", tenantName: "", startDate: "" });
  };
  const handleDeleteRoom = (id) => {
    setRooms(rooms.filter((r) => r.id !== id));
  };

  // --- មុខងារបង្កើតវិក័យបត្រ និង Sync ទៅ Google ---
  const handleGenerateInvoice = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const room = rooms.find((r) => r.id === parseInt(billingData.roomId));
    if (!room) return;

    const wOld = parseFloat(billingData.waterOld) || 0;
    const wNew = parseFloat(billingData.waterNew) || 0;
    const waterUsage = wNew - wOld;

    if (waterUsage < 0) {
      setErrorMsg("កំហុស៖ គីឡូទឹកថ្មីត្រូវតែធំជាង ឬស្មើគីឡូចាស់!");
      return;
    }

    const waterTotalUSD = parseFloat((waterUsage * rates.water).toFixed(2));
    const garbageTotalUSD = parseFloat(rates.garbage);
    const rentUSD = parseFloat(room.price);

    const grandTotalUSD = (rentUSD + waterTotalUSD + garbageTotalUSD).toFixed(
      2
    );
    const grandTotalRiel = (
      parseFloat(grandTotalUSD) * rates.exchangeRate
    ).toLocaleString();

    const invoice = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString(),
      month: billingData.month,
      roomNumber: room.number,
      tenantName: room.tenantName,
      startDate: room.startDate || "",
      rentUSD,
      waterOld: wOld,
      waterNew: wNew,
      waterUsage,
      waterTotalUSD,
      garbageTotalUSD,
      grandTotalUSD,
      grandTotalRiel,
      exchangeRate: rates.exchangeRate,
    };

    setInvoices([invoice, ...invoices]);
    setBillingData({
      roomId: "",
      month: new Date().toISOString().slice(0, 7),
      waterOld: "",
      waterNew: "",
    });

    if (
      GOOGLE_APP_SCRIPT_URL !== "សូម_PASTE_WEB_APP_URL_របស់អ្នក_នៅទីនេះ" &&
      GOOGLE_APP_SCRIPT_URL !== ""
    ) {
      setIsSyncing(true);
      try {
        const response = await fetch(GOOGLE_APP_SCRIPT_URL, {
          method: "POST",
          body: JSON.stringify(invoice),
        });
        const result = await response.json();
        if (result.status === "success") {
          setSuccessMsg("បានរក្សាទុកទៅកាន់ Google Drive ដោយជោគជ័យ!");
          setTimeout(() => setSuccessMsg(""), 5000);
        } else {
          setErrorMsg("កំហុសពី Google Drive: " + result.message);
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        setErrorMsg(
          "មិនអាចភ្ជាប់ទៅកាន់ Google Drive បានទេ។ សូមពិនិត្យមើល URL របស់អ្នក។"
        );
      } finally {
        setIsSyncing(false);
      }
    }
  };

  // --- មុខងារផ្សេងៗ (CSV, Print, Copy, ទាញយក JPG) ---
  const exportToCSV = () => {
    if (invoices.length === 0) return;
    const headers = [
      "លេខវិក័យបត្រ",
      "កាលបរិច្ឆេទ",
      "ប្រចាំខែ",
      "លេខបន្ទប់",
      "ឈ្មោះអ្នកជួល",
      "ថ្ងៃចូលស្នាក់នៅ",
      "តម្លៃជួល($)",
      "កុងទ័រចាស់",
      "កុងទ័រថ្មី",
      "ប្រើទឹក(ម៣)",
      "ថ្លៃទឹក($)",
      "ថ្លៃសម្រាម($)",
      "សរុប($)",
      "សរុបប្រហែល(រៀល)",
    ];
    const csvRows = invoices.map((inv) => [
      inv.id,
      inv.date,
      inv.month,
      inv.roomNumber,
      inv.tenantName,
      inv.startDate,
      inv.rentUSD,
      inv.waterOld,
      inv.waterNew,
      inv.waterUsage,
      inv.waterTotalUSD,
      inv.garbageTotalUSD,
      inv.grandTotalUSD,
      inv.grandTotalRiel.replace(/,/g, ""),
    ]);
    const csvContent = [
      headers.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Invoices_${new Date().toLocaleDateString()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = (invoice) => {
    setInvoiceToPrint(invoice);
    setTimeout(() => {
      window.focus();
      window.print();
    }, 500);
  };

  const handleCopyToGoogleDoc = (inv) => {
    const startDateText = inv.startDate
      ? `ថ្ងៃចូលស្នាក់នៅ (Move-in): ${inv.startDate}\n`
      : "";
    const text = `វិក័យបត្រទូទាត់ប្រាក់ (INVOICE)\n--------------------------------------\nបន្ទប់ (Room): ${
      inv.roomNumber
    }\nអ្នកជួល (Name): ${inv.tenantName}\n${startDateText}\nលេខវិក័យបត្រ: ${
      inv.id
    }\nកាលបរិច្ឆេទ: ${inv.date}\nប្រចាំខែ: ${
      inv.month
    }\n--------------------------------------\nការបរិយាយ:\n1. ថ្លៃឈ្នួលបន្ទប់ (Rent): $${inv.rentUSD.toFixed(
      2
    )}\n2. ថ្លៃទឹក (Water) [លេខចាស់: ${inv.waterOld} | លេខថ្មី: ${
      inv.waterNew
    } | ប្រើប្រាស់: ${inv.waterUsage.toFixed(
      2
    )} ម៣]: $${inv.waterTotalUSD.toFixed(
      2
    )}\n3. ថ្លៃសម្រាម (Garbage): $${inv.garbageTotalUSD.toFixed(
      2
    )}\n--------------------------------------\nសរុបជាដុល្លារ (Total USD): $${
      inv.grandTotalUSD
    }\nសរុបប្រហែល (Total Riel): ${
      inv.grandTotalRiel
    } ៛\n--------------------------------------\nសូមអរគុណ! (Thank You!)\nលេខទូរសព្ទទំនាក់ទំនង : 096 49 777 05`;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      alert(
        "បានចំលងទិន្នន័យដោយជោគជ័យ! លោកអ្នកអាច Paste (Ctrl+V) ចូល Google Doc បានឥឡូវនេះ។"
      );
    } catch (err) {
      console.error("Failed to copy", err);
    }
    document.body.removeChild(textArea);
  };

  // មុខងារទាញយករូបភាព JPG
  const handleDownloadJPG = async (inv) => {
    setIsCapturing(true);
    setCaptureInvoice(inv);

    setTimeout(async () => {
      try {
        const html2canvas = await loadHtml2Canvas();
        const captureElement = document.getElementById(
          "offscreen-invoice-capture"
        );

        if (captureElement) {
          const canvas = await html2canvas(captureElement, {
            scale: 2,
            backgroundColor: "#ffffff",
            logging: false,
            useCORS: true, // ត្រូវការបើយករូបភាពពី URL ក្រៅ
          });

          const image = canvas.toDataURL("image/jpeg", 0.9);

          const link = document.createElement("a");
          link.href = image;
          link.download = `Invoice_${inv.roomNumber}_${inv.month}.jpg`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } catch (error) {
        console.error("Error capturing image:", error);
        alert("បរាជ័យក្នុងការទាញយករូបភាព។ សូមព្យាយាមម្តងទៀត។");
      } finally {
        setIsCapturing(false);
        setCaptureInvoice(null);
      }
    }, 500);
  };

  const stats = useMemo(() => {
    return {
      totalRooms: rooms.length,
      occupied: rooms.filter((r) => r.status === "occupied").length,
      available: rooms.filter((r) => r.status === "available").length,
      totalRevenueUSD: invoices
        .reduce((sum, inv) => sum + parseFloat(inv.grandTotalUSD), 0)
        .toFixed(2),
    };
  }, [rooms, invoices]);

  // បើមិនទាន់ Login
  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-100 font-sans">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-200">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-blue-100 p-4 rounded-full mb-3">
              <Lock size={32} className="text-blue-700" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              ប្រព័ន្ធគ្រប់គ្រងបន្ទប់ជួល
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              សូមបញ្ចូលលេខសម្ងាត់ដើម្បីចូលប្រើប្រាស់
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="លេខសម្ងាត់ (ឧ. 123)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full p-3 border rounded-xl outline-none focus:ring-2 ${
                  loginError
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-blue-200"
                }`}
                autoFocus
              />
              {loginError && (
                <p className="text-red-500 text-sm mt-1">
                  លេខសម្ងាត់មិនត្រឹមត្រូវទេ!
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-bold text-lg transition-colors flex justify-center items-center gap-2"
            >
              <LogIn size={20} /> ចូលប្រព័ន្ធ
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <React.Fragment>
      <style>
        {`
          @media print {
            @page { size: A5 portrait; margin: 10mm; }
            body { -webkit-print-color-adjust: exact; background: white; }
            #main-app { display: none !important; }
            #print-area { display: block !important; position: absolute; left: 0; top: 0; width: 100%; background: white; }
          }
          @media screen { #print-area { display: none !important; } }
        `}
      </style>

      {/* --- ការរៀបចំ DOM ក្រៅអេក្រង់ (សម្រាប់ Screenshot ជា JPG) --- */}
      <div
        style={{ position: "fixed", left: "-9999px", top: "0", zIndex: -9999 }}
      >
        {captureInvoice && (
          <div
            id="offscreen-invoice-capture"
            className="w-[148mm] bg-white"
            style={{ minHeight: "210mm" }}
          >
            <InvoiceTemplate inv={captureInvoice} rates={rates} />
          </div>
        )}
      </div>

      {/* --- Main App UI --- */}
      <div
        id="main-app"
        className={`flex h-screen bg-gray-100 font-sans print:hidden ${
          isCapturing ? "opacity-70 pointer-events-none" : ""
        }`}
      >
        {/* Loading Overlay ពេលកំពុងទាញយក JPG */}
        {isCapturing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="bg-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="font-bold text-gray-700">
                កំពុងបង្កើតរូបភាព JPG...
              </span>
            </div>
          </div>
        )}

        {/* Sidebar */}
        <div className="w-64 bg-blue-900 text-white flex flex-col hidden md:flex">
          <div className="p-5 flex items-center gap-3 border-b border-blue-800">
            <BedDouble size={28} className="text-blue-300" />
            <h1 className="text-xl font-bold">POS បន្ទប់ជួល</h1>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                activeTab === "dashboard" ? "bg-blue-800" : "hover:bg-blue-800"
              }`}
            >
              <Home size={20} /> ផ្ទាំងគ្រប់គ្រង
            </button>
            <button
              onClick={() => setActiveTab("rooms")}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                activeTab === "rooms" ? "bg-blue-800" : "hover:bg-blue-800"
              }`}
            >
              <BedDouble size={20} /> គ្រប់គ្រងបន្ទប់
            </button>
            <button
              onClick={() => setActiveTab("billing")}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                activeTab === "billing" ? "bg-blue-800" : "hover:bg-blue-800"
              }`}
            >
              <Calculator size={20} /> គិតប្រាក់ / វិក័យបត្រ
            </button>
            <button
              onClick={() => setActiveTab("invoices")}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                activeTab === "invoices" ? "bg-blue-800" : "hover:bg-blue-800"
              }`}
            >
              <FileText size={20} /> ប្រវត្តិវិក័យបត្រ
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                activeTab === "settings" ? "bg-blue-800" : "hover:bg-blue-800"
              }`}
            >
              <Settings size={20} /> ការកំណត់
            </button>
          </nav>
          <div className="p-4 border-t border-blue-800">
            <button
              onClick={() => setIsAuthenticated(false)}
              className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-red-600 hover:bg-red-700 transition-colors text-sm"
            >
              ចាកចេញ (Logout)
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          {/* Mobile Header */}
          <div className="md:hidden flex gap-2 mb-4 overflow-x-auto pb-2">
            {["dashboard", "rooms", "billing", "invoices", "settings"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 whitespace-nowrap rounded-lg text-sm font-medium ${
                    activeTab === tab
                      ? "bg-blue-900 text-white"
                      : "bg-white text-gray-700"
                  }`}
                >
                  {tab === "dashboard"
                    ? "ផ្ទាំងគ្រប់គ្រង"
                    : tab === "rooms"
                    ? "បន្ទប់"
                    : tab === "billing"
                    ? "គិតប្រាក់"
                    : tab === "invoices"
                    ? "វិក័យបត្រ"
                    : "ការកំណត់"}
                </button>
              )
            )}
          </div>

          {/* --- ផ្ទាំងគ្រប់គ្រង (Dashboard) --- */}
          {activeTab === "dashboard" && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                ផ្ទាំងគ្រប់គ្រងទូទៅ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-gray-500 text-sm font-medium mb-1">
                    បន្ទប់សរុប
                  </p>
                  <p className="text-3xl font-bold text-gray-800">
                    {stats.totalRooms}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-gray-500 text-sm font-medium mb-1">
                    កំពុងជួល
                  </p>
                  <p className="text-3xl font-bold text-green-600">
                    {stats.occupied}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-gray-500 text-sm font-medium mb-1">
                    បន្ទប់ទំនេរ
                  </p>
                  <p className="text-3xl font-bold text-blue-600">
                    {stats.available}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <p className="text-gray-500 text-sm font-medium mb-1">
                    ចំណូលសរុបប៉ាន់ស្មាន
                  </p>
                  <p className="text-3xl font-bold text-orange-600">
                    ${stats.totalRevenueUSD}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* --- គ្រប់គ្រងបន្ទប់ (Rooms) --- */}
          {activeTab === "rooms" && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                បញ្ជីបន្ទប់ជួល
              </h2>

              <div
                className={`p-6 rounded-xl shadow-sm border mb-6 transition-colors ${
                  editingRoomId
                    ? "bg-orange-50 border-orange-200"
                    : "bg-white border-gray-100"
                }`}
              >
                <h3
                  className={`text-lg font-medium mb-4 flex items-center gap-2 ${
                    editingRoomId ? "text-orange-700" : "text-gray-800"
                  }`}
                >
                  {editingRoomId ? (
                    <Edit size={20} />
                  ) : (
                    <Plus size={20} className="text-blue-600" />
                  )}
                  {editingRoomId ? "កែប្រែព័ត៌មានបន្ទប់" : "បន្ថែមបន្ទប់ថ្មី"}
                </h3>
                <form onSubmit={handleSaveRoom}>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        លេខបន្ទប់ *
                      </label>
                      <input
                        required
                        type="text"
                        value={roomForm.number}
                        onChange={(e) =>
                          setRoomForm({ ...roomForm, number: e.target.value })
                        }
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        placeholder="ឧ. A03"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        តម្លៃជួល ($) *
                      </label>
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={roomForm.price}
                        onChange={(e) =>
                          setRoomForm({ ...roomForm, price: e.target.value })
                        }
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        placeholder="ឧ. 50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ឈ្មោះអ្នកជួល (បើមាន)
                      </label>
                      <input
                        type="text"
                        value={roomForm.tenantName}
                        onChange={(e) =>
                          setRoomForm({
                            ...roomForm,
                            tenantName: e.target.value,
                          })
                        }
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        placeholder="ឈ្មោះ..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ថ្ងៃខែចូលជួល
                      </label>
                      <input
                        type="date"
                        value={roomForm.startDate}
                        onChange={(e) =>
                          setRoomForm({
                            ...roomForm,
                            startDate: e.target.value,
                          })
                        }
                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="submit"
                      className={`${
                        editingRoomId
                          ? "bg-orange-600 hover:bg-orange-700"
                          : "bg-blue-600 hover:bg-blue-700"
                      } text-white px-4 py-2 rounded font-medium transition-colors flex items-center gap-2`}
                    >
                      {editingRoomId ? "រក្សាទុកការប្រែប្រួល" : "បន្ថែមបន្ទប់"}
                    </button>
                    {editingRoomId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded font-medium transition-colors flex items-center gap-2"
                      >
                        <X size={18} /> បោះបង់
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="p-4 font-semibold text-gray-600">
                        លេខបន្ទប់
                      </th>
                      <th className="p-4 font-semibold text-gray-600">
                        តម្លៃ ($)
                      </th>
                      <th className="p-4 font-semibold text-gray-600">
                        អ្នកជួល
                      </th>
                      <th className="p-4 font-semibold text-gray-600">
                        ថ្ងៃចូលជួល
                      </th>
                      <th className="p-4 font-semibold text-gray-600">
                        ស្ថានភាព
                      </th>
                      <th className="p-4 font-semibold text-gray-600 text-center">
                        សកម្មភាព
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map((room) => (
                      <tr
                        key={room.id}
                        className="border-b last:border-0 hover:bg-gray-50"
                      >
                        <td className="p-4 font-medium">{room.number}</td>
                        <td className="p-4">${room.price}</td>
                        <td className="p-4">
                          {room.tenantName ? (
                            <span className="font-medium text-gray-800">
                              {room.tenantName}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="p-4 text-gray-600">
                          {room.startDate || "-"}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              room.status === "occupied"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {room.status === "occupied"
                              ? "មានអ្នកជួល"
                              : "ទំនេរ"}
                          </span>
                        </td>
                        <td className="p-4 flex justify-center gap-2">
                          <button
                            onClick={() => handleEditClick(room)}
                            className="text-orange-500 hover:bg-orange-50 p-2 rounded transition-colors"
                            title="កែប្រែ"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteRoom(room.id)}
                            className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                            title="លុប"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* --- ការគិតប្រាក់ (Billing) --- */}
          {activeTab === "billing" && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                បង្កើតវិក័យបត្រគិតប្រាក់
              </h2>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-3xl relative">
                {/* Messages Box */}
                {errorMsg && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3">
                    <AlertCircle size={20} />{" "}
                    <span className="font-medium">{errorMsg}</span>
                  </div>
                )}
                {successMsg && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-3">
                    <CloudUpload size={20} />{" "}
                    <span className="font-medium">{successMsg}</span>
                  </div>
                )}
                {isSyncing && (
                  <div className="absolute top-0 left-0 w-full h-full bg-white/70 z-10 flex items-center justify-center rounded-xl">
                    <div className="flex flex-col items-center gap-3 bg-white p-6 rounded-xl shadow-lg border">
                      <CloudUpload
                        className="animate-bounce text-blue-600"
                        size={32}
                      />
                      <span className="font-bold text-gray-700">
                        កំពុងបញ្ជូនទិន្នន័យ...
                      </span>
                    </div>
                  </div>
                )}

                <form onSubmit={handleGenerateInvoice}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ជ្រើសរើសបន្ទប់ *
                      </label>
                      <select
                        required
                        value={billingData.roomId}
                        onChange={(e) =>
                          setBillingData({
                            ...billingData,
                            roomId: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                      >
                        <option value="">-- សូមជ្រើសរើស --</option>
                        {rooms
                          .filter((r) => r.status === "occupied")
                          .map((room) => (
                            <option key={room.id} value={room.id}>
                              បន្ទប់ {room.number} ({room.tenantName})
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        សម្រាប់ប្រចាំខែ *
                      </label>
                      <input
                        required
                        type="month"
                        value={billingData.month}
                        onChange={(e) =>
                          setBillingData({
                            ...billingData,
                            month: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                      />
                    </div>
                  </div>

                  <div className="mb-8">
                    <div className="border border-blue-100 bg-blue-50/30 p-5 rounded-xl">
                      <h3 className="font-semibold text-blue-800 mb-4 border-b border-blue-200 pb-2">
                        ការប្រើប្រាស់ទឹក
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">
                            កុងទ័រចាស់ (ម៣)
                          </label>
                          <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            value={billingData.waterOld}
                            onChange={(e) =>
                              setBillingData({
                                ...billingData,
                                waterOld: e.target.value,
                              })
                            }
                            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">
                            កុងទ័រថ្មី (ម៣)
                          </label>
                          <input
                            required
                            type="number"
                            min="0"
                            step="0.01"
                            value={billingData.waterNew}
                            onChange={(e) =>
                              setBillingData({
                                ...billingData,
                                waterNew: e.target.value,
                              })
                            }
                            className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 flex justify-between items-center text-gray-700">
                      <span className="font-medium">
                        ថ្លៃប្រមូលសម្រាមប្រចាំខែ៖
                      </span>
                      <span className="font-bold text-lg">
                        ${rates.garbage.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t">
                    <button
                      type="submit"
                      disabled={isSyncing}
                      className={`${
                        isSyncing
                          ? "bg-blue-400 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700"
                      } text-white px-6 py-3 rounded-lg font-bold transition-colors flex items-center gap-2 shadow-sm`}
                    >
                      <FileDown size={20} /> បង្កើតវិក័យបត្រ
                    </button>
                  </div>
                </form>
              </div>

              {/* ListView នៃវិក័យបត្រ */}
              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4 text-gray-800">
                  បញ្ជីវិក័យបត្រថ្មីៗ (List View)
                </h3>
                {invoices.length === 0 ? (
                  <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center text-gray-500">
                    មិនទាន់មានវិក័យបត្រនៅឡើយទេ
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="p-4 font-semibold text-gray-600">
                            លេខវិក័យបត្រ
                          </th>
                          <th className="p-4 font-semibold text-gray-600">
                            ប្រចាំខែ
                          </th>
                          <th className="p-4 font-semibold text-gray-600">
                            បន្ទប់
                          </th>
                          <th className="p-4 font-semibold text-gray-600">
                            សរុប ($)
                          </th>
                          <th className="p-4 font-semibold text-gray-600 text-center">
                            សកម្មភាព
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((inv) => (
                          <tr
                            key={inv.id}
                            className="border-b last:border-0 hover:bg-gray-50"
                          >
                            <td className="p-4 font-bold text-blue-700">
                              {inv.id}
                            </td>
                            <td className="p-4">{inv.month}</td>
                            <td className="p-4 font-bold">{inv.roomNumber}</td>
                            <td className="p-4 font-bold text-red-600">
                              ${inv.grandTotalUSD}
                            </td>
                            <td className="p-4 flex flex-wrap justify-center gap-2">
                              <button
                                onClick={() => setPreviewInvoice(inv)}
                                className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded text-sm font-medium transition-colors border border-blue-200"
                              >
                                មើល
                              </button>
                              <button
                                onClick={() => handleDownloadJPG(inv)}
                                className="bg-purple-50 hover:bg-purple-100 text-purple-700 px-3 py-1.5 rounded text-sm font-medium transition-colors border border-purple-200 flex items-center gap-1"
                                title="ទាញយករូបភាព JPG"
                              >
                                <FileImage size={16} /> JPG
                              </button>
                              <button
                                onClick={() => handlePrint(inv)}
                                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center gap-1"
                              >
                                <Printer size={16} /> Print
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* --- ប្រវត្តិវិក័យបត្រ (Invoices) --- */}
          {activeTab === "invoices" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  ប្រវត្តិវិក័យបត្រ
                </h2>
                <button
                  onClick={exportToCSV}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Download size={18} /> ទាញយក (CSV)
                </button>
              </div>

              {invoices.length === 0 ? (
                <div className="bg-white p-10 rounded-xl shadow-sm border border-gray-100 text-center text-gray-500">
                  មិនទាន់មានវិក័យបត្រនៅឡើយទេ
                </div>
              ) : (
                <div className="space-y-4">
                  {invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4"
                    >
                      <div className="flex-1">
                        <div className="flex gap-4 mb-2">
                          <span className="font-bold text-blue-800">
                            {inv.id}
                          </span>
                          <span className="text-gray-500">
                            ប្រចាំខែ: {inv.month}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 flex flex-wrap gap-x-6 gap-y-2">
                          <span>
                            បន្ទប់:{" "}
                            <strong className="text-gray-800">
                              {inv.roomNumber}
                            </strong>
                          </span>
                          <span>
                            អ្នកជួល:{" "}
                            <strong className="text-gray-800">
                              {inv.tenantName}
                            </strong>
                          </span>
                          <span>
                            សរុប:{" "}
                            <strong className="text-red-600 text-lg">
                              ${inv.grandTotalUSD}
                            </strong>
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setPreviewInvoice(inv)}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 border border-blue-200"
                        >
                          មើល (Preview)
                        </button>
                        <button
                          onClick={() => handleDownloadJPG(inv)}
                          className="bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 border border-purple-200"
                        >
                          <FileImage size={18} /> ទាញយក JPG
                        </button>
                        <button
                          onClick={() => handlePrint(inv)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                        >
                          <Printer size={18} /> Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* --- ការកំណត់ (Settings) --- */}
          {activeTab === "settings" && (
            <div>
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                ការកំណត់ប្រព័ន្ធ
              </h2>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-md">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      តម្លៃទឹក (ដុល្លារ ក្នុង ១ម៉ែត្រគូប)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={rates.water}
                      onChange={(e) =>
                        setRates({ ...rates, water: Number(e.target.value) })
                      }
                      className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      តម្លៃសម្រាមប្រចាំខែ (ដុល្លារ)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={rates.garbage}
                      onChange={(e) =>
                        setRates({ ...rates, garbage: Number(e.target.value) })
                      }
                      className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="border-t pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      អត្រាប្តូរប្រាក់ (១ដុល្លារ = ...រៀល)
                    </label>
                    <input
                      type="number"
                      value={rates.exchangeRate}
                      onChange={(e) =>
                        setRates({
                          ...rates,
                          exchangeRate: Number(e.target.value),
                        })
                      }
                      className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- Modal Preview (បង្ហាញតែលើអេក្រង់ លាក់ពេល Print) --- */}
      {previewInvoice && (
        <div className="fixed inset-0 bg-black/70 z-50 flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto print:hidden">
          <div className="bg-gray-100 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden max-h-[95vh]">
            {/* Toolbar */}
            <div className="bg-white px-4 py-3 border-b flex flex-wrap justify-between items-center shadow-sm z-10 sticky top-0 gap-2">
              <h3 className="font-bold text-gray-800 text-lg">
                ទិដ្ឋភាពវិក័យបត្រ (A5)
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleDownloadJPG(previewInvoice)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <FileImage size={18} /> ទាញយក JPG
                </button>
                <button
                  onClick={() => handlePrint(previewInvoice)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <Printer size={18} /> Print / PDF
                </button>
                <button
                  onClick={() => setPreviewInvoice(null)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <X size={18} /> បិទ
                </button>
              </div>
            </div>

            {/* Paper Container */}
            <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex justify-center bg-gray-200">
              <div
                className="w-full max-w-[148mm] bg-white shadow-md relative mx-auto"
                style={{ minHeight: "210mm" }}
              >
                <InvoiceTemplate inv={previewInvoice} rates={rates} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- Hidden Print Area --- */}
      <div id="print-area">
        {invoiceToPrint && (
          <InvoiceTemplate inv={invoiceToPrint} rates={rates} />
        )}
      </div>
    </React.Fragment>
  );
}
