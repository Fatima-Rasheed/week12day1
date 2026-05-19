// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MyToken {

    // ── Token Info ───────────────────────────────────────────
    string public name     = "MyToken";
    string public symbol   = "MTK";
    uint8  public decimals = 18;
    uint   public totalSupply;

    // ── State ────────────────────────────────────────────────
    address public owner;
    bool    public paused;

    // ── Mappings ─────────────────────────────────────────────
    mapping(address => uint) public balanceOf;
    mapping(address => mapping(address => uint)) public allowance;

    // ── Events ───────────────────────────────────────────────
    event Transfer(address indexed from, address indexed to, uint value);
    event Approval(address indexed owner, address indexed spender, uint value);
    event Paused(address account);
    event Unpaused(address account);

    // ── Modifiers ────────────────────────────────────────────
    modifier onlyOwner() {
        require(msg.sender == owner, "Not the owner");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }

    modifier whenPaused() {
        require(paused, "Contract is not paused");
        _;
    }

    // ── Constructor ──────────────────────────────────────────
    constructor(uint _initialSupply) {
        owner = msg.sender;
        totalSupply = _initialSupply * (10 ** decimals);
        balanceOf[msg.sender] = totalSupply;
        emit Transfer(address(0), msg.sender, totalSupply);
    }

    // ── Transfer ─────────────────────────────────────────────
    function transfer(address _to, uint _value)
        public
        whenNotPaused
        returns (bool success)
    {
        require(balanceOf[msg.sender] >= _value, "Not enough balance");
        balanceOf[msg.sender] -= _value;
        balanceOf[_to]        += _value;
        emit Transfer(msg.sender, _to, _value);
        return true;
    }

    // ── Approve ──────────────────────────────────────────────
    function approve(address _spender, uint _value)
        public
        returns (bool success)
    {
        allowance[msg.sender][_spender] = _value;
        emit Approval(msg.sender, _spender, _value);
        return true;
    }

    // ── TransferFrom ─────────────────────────────────────────
    function transferFrom(address _from, address _to, uint _value)
        public
        whenNotPaused
        returns (bool success)
    {
        require(balanceOf[_from] >= _value, "Not enough balance");
        require(allowance[_from][msg.sender] >= _value, "Not approved");
        balanceOf[_from]              -= _value;
        balanceOf[_to]                += _value;
        allowance[_from][msg.sender]  -= _value;
        emit Transfer(_from, _to, _value);
        return true;
    }

    // ── Mint (Owner Only) ────────────────────────────────────
    function mint(address _to, uint _value) public onlyOwner {
        totalSupply      += _value;
        balanceOf[_to]   += _value;
        emit Transfer(address(0), _to, _value);
    }

    // ── Burn ─────────────────────────────────────────────────
    function burn(uint _value) public {
        require(balanceOf[msg.sender] >= _value, "Not enough balance");
        balanceOf[msg.sender] -= _value;
        totalSupply           -= _value;
        emit Transfer(msg.sender, address(0), _value);
    }

    // ── Pause (Owner Only) ───────────────────────────────────
    function pause() public onlyOwner whenNotPaused {
        paused = true;
        emit Paused(msg.sender);
    }

    // ── Unpause (Owner Only) ─────────────────────────────────
    function unpause() public onlyOwner whenPaused {
        paused = false;
        emit Unpaused(msg.sender);
    }
}
