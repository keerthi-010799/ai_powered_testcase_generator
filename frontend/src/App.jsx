import {useState} from "react";
import "./App.css";
const options=["Positive","Negative","Boundary","Edge Case"];
const columns=["ID","Title","Type","Priority","Precondition","Steps","Test Data","Expected Result"];
function csvSafe(value){
  const text=String(value??"");
  const safe=/^[\s]*[=+@\-]/.test(text)?"'"+text:text;
  return `"${safe.replace(/"/g,'""')}"`;
}
function download(filename,contents,mime){
  const url=URL.createObjectURL(new Blob([contents],{type:mime}));
  const link=document.createElement("a");link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function App(){
  const [requirement,setRequirement]=useState("");
  const [selectedTypes,setSelectedTypes]=useState(options);
  const [testCases,setTestCases]=useState([]);
  const [message,setMessage]=useState("");
  const [loading,setLoading]=useState(false);
  function toggle(type){setSelectedTypes(current=>current.includes(type)?current.filter(t=>t!==type):[...current,type]);}
  async function generate(){
    if(!requirement.trim()){setMessage("Please enter a requirement first.");return;}
    if(!selectedTypes.length){setMessage("Select at least one scenario type.");return;}
    setLoading(true);setMessage("");setTestCases([]);
    try {
      const response=await fetch("http://localhost:5000/api/generate-test-cases",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requirement,selectedTypes})});
      const data=await response.json();
      if(!response.ok || !data.success) throw new Error(data.message || "Generation failed");
      setTestCases(data.testCases);setMessage(`${data.testCases.length} test cases generated successfully!`);
    } catch(error){setMessage(error.message || "Could not connect to the backend.");}
    finally{setLoading(false);}
  }
  function exportCSV(){
    const rows=testCases.map(t=>[t.id,t.title,t.type,t.priority,t.precondition,t.steps.map((s,i)=>`${i+1}. ${s}`).join("\n"),t.testData,t.expected]);
    download("AI_Generated_Test_Cases.csv","\uFEFF"+[columns,...rows].map(row=>row.map(csvSafe).join(",")).join("\r\n"),"text/csv;charset=utf-8");
  }
  function exportJSON(){download("AI_Generated_Test_Cases.json",JSON.stringify(testCases,null,2),"application/json");}
  return <main className="app">
    <header className="topbar"><div className="brand"><span className="brand-icon">✳</span> TestCase AI</div><span className="status">QA WORKSPACE</span></header>
    <section className="hero"><span className="eyebrow">AI-POWERED QA ASSISTANT</span><h1>Turn requirements into <span>test cases.</span></h1><p>Create structured test scenarios from user stories and business requirements.</p></section>
    <section className="panel">
      <label htmlFor="requirement">Your requirement</label>
      <textarea id="requirement" rows={5} maxLength={5000} value={requirement} onChange={e=>setRequirement(e.target.value)} placeholder="As a user, I want to log in using my email and password..." />
      <div className="char-count">{requirement.length}/5000 characters</div>
      <h3>Scenario types</h3><div className="scenario-list">{options.map(type=><label className="scenario" key={type}><input type="checkbox" checked={selectedTypes.includes(type)} onChange={()=>toggle(type)}/>{type}</label>)}</div>
      <button className="primary-btn" disabled={loading} onClick={generate}>{loading?"Generating...":"✨ Generate test cases"}</button>
      {message&&<p role="status" className="message">{message}</p>}
    </section>
    <section className="results">
      {testCases.length>0&&<div className="stats-grid">{options.map(type=><div className="stat-card" key={type}><strong>{testCases.filter(t=>t.type===type).length}</strong><span>{type}</span></div>)}</div>}
      <div className="results-header"><div><h2>Generated test cases</h2><p>Your test scenarios will appear here.</p></div><div className="export-actions"><button className="export-btn" disabled={!testCases.length} onClick={exportCSV}>↓ Export CSV</button><button className="export-btn" disabled={!testCases.length} onClick={exportJSON}>↓ Export JSON</button></div></div>
      {!testCases.length?<div className="empty-state"><div className="empty-icon">▤</div><h3>No test cases yet</h3><p>Enter a requirement and generate your first results.</p></div>:<div className="table-wrap"><table><thead><tr>{columns.map(col=><th key={col}>{col}</th>)}</tr></thead><tbody>{testCases.map(t=><tr key={t.id}><td>{t.id}</td><td>{t.title}</td><td><span className="type-tag">{t.type}</span></td><td>{t.priority}</td><td>{t.precondition}</td><td><ol>{t.steps.map((step,i)=><li key={i}>{step}</li>)}</ol></td><td>{t.testData}</td><td>{t.expected}</td></tr>)}</tbody></table></div>}
    </section><footer>Built for better software quality.</footer>
  </main>;
}
