// ── PASTE YOUR CONTRACT ADDRESS HERE ──
const CONTRACT_ADDRESS = "0x6d88570843441660637d32a87623223A2ace4857";

const ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function paused() view returns (bool)",
  "function owner() view returns (address)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  "function mint(address to, uint256 amount)",
  "function burn(uint256 amount)",
  "function pause()",
  "function unpause()"
];

let provider, signer, contract;

function showResult(id, message, isError = false) {
  const el = document.getElementById(id);
  el.style.display = "block";
  el.style.color = isError ? "#ff6b6b" : "#00ff88";
  el.textContent = message;
}

// ── TAB SWITCHER ──
function switchTab(name, el) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
  el.classList.add("active");
  document.getElementById("tab-" + name).classList.add("active");
}

// ── CONNECT ──
async function connectWallet() {
  try {
    if (!window.ethereum) { alert("MetaMask not found! Please install it."); return; }
    await window.ethereum.request({ method: "eth_requestAccounts" });
    provider = new ethers.providers.Web3Provider(window.ethereum);
    signer = provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    const address = await signer.getAddress();
    const short = address.slice(0, 6) + "..." + address.slice(-4);
    // update header status
    const statusEl = document.getElementById("status");
    const dotEl    = document.getElementById("statusDot");
    const btnEl    = document.getElementById("connectBtn");
    statusEl.textContent = short;
    statusEl.classList.add("connected");
    dotEl.classList.add("connected");
    btnEl.textContent = "Connected";
    btnEl.style.background = "linear-gradient(135deg, #00e676, #00d4ff)";
  } catch (err) { alert("Error: " + err.message); }
}

// ── READ: Token Info ──
async function getTokenInfo() {
  try {
    if (!contract) { showResult("infoResult", "Connect wallet first!", true); return; }
    const name      = await contract.name();
    const symbol    = await contract.symbol();
    const decimals  = await contract.decimals();
    const supply    = await contract.totalSupply();
    const isPaused  = await contract.paused();
    const ownerAddr = await contract.owner();
    const formatted = ethers.utils.formatUnits(supply, decimals);
    showResult("infoResult",
      "name:        " + name + "\n" +
      "symbol:      " + symbol + "\n" +
      "decimals:    " + decimals + "\n" +
      "totalSupply: " + formatted + " " + symbol + "\n" +
      "paused:      " + isPaused + "\n" +
      "owner:       " + ownerAddr
    );
  } catch (err) { showResult("infoResult", "Error: " + err.message, true); }
}

// ── READ: balanceOf ──
async function checkBalance() {
  try {
    if (!contract) { showResult("balanceResult", "Connect wallet first!", true); return; }
    const address = document.getElementById("balanceAddress").value.trim();
    if (!address) { showResult("balanceResult", "Enter an address!", true); return; }
    const balance = await contract.balanceOf(address);
    const formatted = ethers.utils.formatUnits(balance, 18);
    showResult("balanceResult", "Balance: " + formatted + " MTK");
  } catch (err) { showResult("balanceResult", "Error: " + err.message, true); }
}

// ── READ: allowance ──
async function checkAllowance() {
  try {
    if (!contract) { showResult("allowanceResult", "Connect wallet first!", true); return; }
    const ownerAddr   = document.getElementById("allowanceOwner").value.trim();
    const spenderAddr = document.getElementById("allowanceSpender").value.trim();
    if (!ownerAddr || !spenderAddr) { showResult("allowanceResult", "Enter both addresses!", true); return; }
    const amount = await contract.allowance(ownerAddr, spenderAddr);
    const formatted = ethers.utils.formatUnits(amount, 18);
    showResult("allowanceResult", "Allowance: " + formatted + " MTK");
  } catch (err) { showResult("allowanceResult", "Error: " + err.message, true); }
}

// ── READ: paused ──
async function checkPaused() {
  try {
    if (!contract) { showResult("pausedResult", "Connect wallet first!", true); return; }
    const isPaused = await contract.paused();
    showResult("pausedResult", isPaused ? "true — transfers are BLOCKED" : "false — transfers are ACTIVE");
  } catch (err) { showResult("pausedResult", "Error: " + err.message, true); }
}

// ── WRITE: transfer ──
async function transferTokens() {
  try {
    if (!contract) { showResult("transferResult", "Connect wallet first!", true); return; }
    const to = document.getElementById("transferTo").value.trim();
    const amount = document.getElementById("transferAmount").value;
    if (!to || !amount) { showResult("transferResult", "Fill in all fields!", true); return; }
    // ── pre-check: is contract paused? ──
    const isPaused = await contract.paused();
    if (isPaused) { showResult("transferResult", "🔴 Contract is paused — transfers are blocked. Ask owner to unpause first.", true); return; }
    const parsed = ethers.utils.parseUnits(amount, 18);
    const tx = await contract.transfer(to, parsed);
    showResult("transferResult", "⏳ Pending...\nTX: " + tx.hash);
    await tx.wait();
    showResult("transferResult", "✅ transfer successful!\nTX: " + tx.hash);
  } catch (err) { showResult("transferResult", "Error: " + err.message, true); }
}

// ── WRITE: approve ──
async function approveSpender() {
  try {
    if (!contract) { showResult("approveResult", "Connect wallet first!", true); return; }
    const spender = document.getElementById("approveSpender").value.trim();
    const amount  = document.getElementById("approveAmount").value;
    if (!spender || !amount) { showResult("approveResult", "Fill in all fields!", true); return; }
    const parsed = ethers.utils.parseUnits(amount, 18);
    const tx = await contract.approve(spender, parsed);
    showResult("approveResult", "⏳ Pending...\nTX: " + tx.hash);
    await tx.wait();
    showResult("approveResult", "✅ approve successful!\nTX: " + tx.hash);
  } catch (err) { showResult("approveResult", "Error: " + err.message, true); }
}

// ── WRITE: transferFrom ──
async function doTransferFrom() {
  try {
    if (!contract) { showResult("transferFromResult", "Connect wallet first!", true); return; }
    const from   = document.getElementById("transferFromAddr").value.trim();
    const to     = document.getElementById("transferFromTo").value.trim();
    const amount = document.getElementById("transferFromAmount").value;
    if (!from || !to || !amount) { showResult("transferFromResult", "Fill in all fields!", true); return; }
    // ── pre-check: is contract paused? ──
    const isPaused = await contract.paused();
    if (isPaused) { showResult("transferFromResult", "🔴 Contract is paused — transfers are blocked. Ask owner to unpause first.", true); return; }
    const parsed = ethers.utils.parseUnits(amount, 18);
    const tx = await contract.transferFrom(from, to, parsed);
    showResult("transferFromResult", "⏳ Pending...\nTX: " + tx.hash);
    await tx.wait();
    showResult("transferFromResult", "✅ transferFrom successful!\nTX: " + tx.hash);
  } catch (err) { showResult("transferFromResult", "Error: " + err.message, true); }
}

// ── WRITE: burn ──
async function burnTokens() {
  try {
    if (!contract) { showResult("burnResult", "Connect wallet first!", true); return; }
    const amount = document.getElementById("burnAmount").value;
    if (!amount) { showResult("burnResult", "Enter an amount!", true); return; }
    const parsed = ethers.utils.parseUnits(amount, 18);
    const tx = await contract.burn(parsed);
    showResult("burnResult", "⏳ Pending...\nTX: " + tx.hash);
    await tx.wait();
    showResult("burnResult", "✅ burn successful!\nTX: " + tx.hash);
  } catch (err) { showResult("burnResult", "Error: " + err.message, true); }
}

// ── OWNER: mint ──
async function mintTokens() {
  try {
    if (!contract) { showResult("mintResult", "Connect wallet first!", true); return; }
    const to     = document.getElementById("mintTo").value.trim();
    const amount = document.getElementById("mintAmount").value;
    if (!to || !amount) { showResult("mintResult", "Fill in all fields!", true); return; }
    const parsed = ethers.utils.parseUnits(amount, 18);
    const tx = await contract.mint(to, parsed);
    showResult("mintResult", "⏳ Pending...\nTX: " + tx.hash);
    await tx.wait();
    showResult("mintResult", "✅ mint successful!\nTX: " + tx.hash);
  } catch (err) { showResult("mintResult", "Error: " + err.message, true); }
}

// ── OWNER: pause ──
async function pauseToken() {
  try {
    if (!contract) { showResult("pauseResult", "Connect wallet first!", true); return; }
    const tx = await contract.pause();
    await tx.wait();
    showResult("pauseResult", "🔴 paused = true — transfers are now BLOCKED");
  } catch (err) { showResult("pauseResult", "Error: " + err.message, true); }
}

// ── OWNER: unpause ──
async function unpauseToken() {
  try {
    if (!contract) { showResult("pauseResult", "Connect wallet first!", true); return; }
    const tx = await contract.unpause();
    await tx.wait();
    showResult("pauseResult", "🟢 paused = false — transfers are now ACTIVE");
  } catch (err) { showResult("pauseResult", "Error: " + err.message, true); }
}
