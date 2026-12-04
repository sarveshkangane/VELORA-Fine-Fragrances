import{t as e}from"./createLucideIcon-CUhyJxYp.js";var t={name:`download`,size:24,node:[[`path`,{d:`M12 15V3`,key:`m9g1x1`}],[`path`,{d:`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`,key:`ih7n3h`}],[`path`,{d:`m7 10 5 5 5-5`,key:`brsn70`}]]};t.node;var n=e(t),r=`velora_orders`,i=`zaptro_orders`,a=`velora:orders-updated`,o=[{value:`confirmed`,label:`Confirmed`,badgeClass:`bg-success-subtle text-success border border-success-subtle`,progress:25},{value:`packed`,label:`Packed & Ready`,badgeClass:`bg-info-subtle text-info-emphasis border border-info-subtle`,progress:50},{value:`in_transit`,label:`In Transit`,badgeClass:`bg-primary-subtle text-primary border border-primary-subtle`,progress:75},{value:`delivered`,label:`Delivered`,badgeClass:`bg-success-subtle text-success border border-success-subtle`,progress:100},{value:`cancelled`,label:`Cancelled`,badgeClass:`bg-danger-subtle text-danger border border-danger-subtle`,progress:100}],s=[{value:`paid`,label:`Paid`,badgeClass:`bg-success-subtle text-success border border-success-subtle`},{value:`unpaid`,label:`Unpaid`,badgeClass:`bg-warning-subtle text-warning-emphasis border border-warning-subtle`},{value:`refunded`,label:`Refunded`,badgeClass:`bg-secondary-subtle text-secondary border border-secondary-subtle`}],c=e=>!!e?.paymentMethodName?.toLowerCase().includes(`cash on delivery`),l=e=>{let t=e?.paymentStatus;return t===`paid`||t===`unpaid`||t===`refunded`?t:c(e)?e?.status===`delivered`?`paid`:`unpaid`:e?.status===`cancelled`?`refunded`:`paid`},u=e=>{let t=typeof e==`string`?e:l(e);return s.find(e=>e.value===t)||s[1]},d=e=>o.find(t=>t.value===e)||o[0],f=()=>{typeof window<`u`&&window.dispatchEvent(new CustomEvent(a))},p=()=>{try{let e=localStorage.getItem(r);if(e){let t=JSON.parse(e);return Array.isArray(t)?t:[]}let t=localStorage.getItem(i);if(t){let e=JSON.parse(t);if(Array.isArray(e))return localStorage.setItem(r,t),e}return[]}catch{return[]}},m=e=>{try{localStorage.setItem(r,JSON.stringify(e)),f()}catch{}},h=e=>{let t=[e,...p()];return m(t),t},g=(e,t)=>{let n=p().map(n=>{if(n.orderId.toUpperCase()!==e.toUpperCase())return n;let r=c(n),i=l(n);return t===`cancelled`?{...n,status:`cancelled`,paymentStatus:r?`unpaid`:`refunded`,cancelReason:n.cancelReason||`Cancelled by Admin`,cancelledAt:n.cancelledAt||new Date().toLocaleString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`,hour:`2-digit`,minute:`2-digit`}),refundStatus:n.refundStatus||(r?`No Charge (COD)`:`Refund Initiated (3–5 business days)`)}:t===`delivered`&&r&&i===`unpaid`?{...n,status:`delivered`,paymentStatus:`paid`,paidAt:n.paidAt||new Date().toLocaleString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`,hour:`2-digit`,minute:`2-digit`})}:{...n,status:t}});return m(n),n},_=(e,t)=>{let n=p().map(n=>n.orderId.toUpperCase()===e.toUpperCase()?{...n,paymentStatus:t,paidAt:t===`paid`?n.paidAt||new Date().toLocaleString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`,hour:`2-digit`,minute:`2-digit`}):null}:n);return m(n),n},v=({orderId:e,reason:t,note:n})=>{let r=p(),i=new Date().toLocaleString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`,hour:`2-digit`,minute:`2-digit`}),a=r.find(t=>t.orderId.toUpperCase()===e.toUpperCase()),o=a?.paymentMethodName?.toLowerCase().includes(`cash on delivery`)?`No Charge (COD)`:`Refund Initiated (3–5 business days)`,s;return s=a?r.map(r=>r.orderId.toUpperCase()===e.toUpperCase()?{...r,status:`cancelled`,cancelReason:t,cancelNote:n,cancelledAt:i,refundStatus:o}:r):[{orderId:e.toUpperCase(),status:`cancelled`,date:new Date().toLocaleDateString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`}),totalAmount:`₹2,995`,paymentMethodName:`Credit Card`,cancelReason:t,cancelNote:n,cancelledAt:i,refundStatus:o,items:[]},...r],m(s),s},y=()=>{let e=p();if(e.length>0)return e;let t=[{orderId:`VLR-849201`,status:`in_transit`,date:new Date().toLocaleDateString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`}),time:`11:30 AM`,items:[{id:`prod-1`,name:`Velora Noir Oud`,selectedSize:`100 ml`,quantity:1,price:2995,image:`https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80`}],subtotalAmount:`₹2,995`,discountAmount:null,shippingAmount:`FREE`,totalAmount:`₹2,995`,rawTotal:2995,currency:`INR`,shippingMethod:`Standard Express`,paymentMethodName:`UPI`,paymentDetails:`aarav@okhdfcbank`,paymentStatus:`paid`,paidAt:`Paid online via UPI`,recipient:{fullName:`Aarav Mehta`,email:`aarav.mehta@example.in`,phone:`+91 98201 44521`,address:`42 Linking Road, Bandra West`,city:`Mumbai`,state:`Maharashtra`,zip:`400050`,country:`India`}},{orderId:`VLR-614092`,status:`confirmed`,date:new Date().toLocaleDateString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`}),time:`02:15 PM`,items:[{id:`prod-5`,name:`Rose Éclat`,selectedSize:`75 ml`,quantity:1,price:2595,image:`https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=80`}],subtotalAmount:`₹2,595`,discountAmount:`₹519`,shippingAmount:`FREE`,totalAmount:`₹2,076`,rawTotal:2076,currency:`INR`,shippingMethod:`Priority Next-Day`,paymentMethodName:`Credit / Debit Card`,paymentDetails:`•••• 4821`,paymentStatus:`paid`,paidAt:`Paid online via Card`,recipient:{fullName:`Ananya Sharma`,email:`ananya.s@example.in`,phone:`+91 98112 77319`,address:`18 Khan Market`,city:`New Delhi`,state:`Delhi`,zip:`110003`,country:`India`}},{orderId:`VLR-703418`,status:`packed`,date:new Date().toLocaleDateString(`en-IN`,{month:`short`,day:`numeric`,year:`numeric`}),time:`04:45 PM`,items:[{id:`prod-4`,name:`Steele Reserve`,selectedSize:`100 ml`,quantity:1,price:2795,image:`https://images.unsplash.com/photo-1563170352-ba54fb431add?auto=format&fit=crop&w=1000&q=80`}],subtotalAmount:`₹2,795`,discountAmount:null,shippingAmount:`FREE`,totalAmount:`₹2,795`,rawTotal:2795,currency:`INR`,shippingMethod:`Standard Express`,paymentMethodName:`Cash on Delivery`,paymentDetails:`Pay on Delivery`,paymentStatus:`unpaid`,paidAt:null,recipient:{fullName:`Rohan Kulkarni`,email:`rohan.k@example.in`,phone:`+91 98230 51890`,address:`14 FC Road, Shivajinagar`,city:`Pune`,state:`Maharashtra`,zip:`411004`,country:`India`}}];return m(t),t},b=e=>String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`),x=(e,t)=>{let n=Array.isArray(e.items)?e.items:[],r=n.length>0?n.map(e=>{let n=e.quantity||1,r=t?t(e.price*n):`₹${Math.round((e.price||0)*n).toLocaleString(`en-IN`)}`,i=e.selectedSize||e.volumeLabel?` (${e.selectedSize||e.volumeLabel})`:``;return`
              <tr>
                <td>${b(e.name+i)}</td>
                <td style="text-align:center;">${n}</td>
                <td style="text-align:right;font-family:monospace;">${b(r)}</td>
              </tr>
            `}).join(``):`<tr><td colspan="3" style="color:#64748b;">No itemized products recorded</td></tr>`,i=d(e.status).label,a=l(e),o=u(a),s=a===`paid`?`#f0fdf4`:a===`unpaid`?`#fefce8`:`#f1f5f9`,c=a===`paid`?`#16a34a`:a===`unpaid`?`#a16207`:`#475569`,f=e.recipient||{};return`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Payment Bill & Receipt - ${b(e.orderId)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 32px 16px; }
    .receipt { max-width: 640px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; margin: 0; }
    .muted { color: #64748b; font-size: 13px; margin: 4px 0 0; }
    .badges { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${e.status===`cancelled`?`#fef2f2`:`#f0fdf4`}; color: ${e.status===`cancelled`?`#dc2626`:`#16a34a`}; }
    .pay-badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: ${s}; color: ${c}; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; font-size: 13px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; }
    th { text-align: left; font-size: 12px; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #e2e8f0; padding: 8px 0; }
    td { padding: 10px 0; border-bottom: 1px solid #f1f5f9; }
    .totals { display: flex; flex-direction: column; gap: 6px; font-size: 14px; border-top: 1px solid #e2e8f0; padding-top: 14px; }
    .row { display: flex; justify-content: space-between; }
    .total-row { font-size: 18px; font-weight: 800; padding-top: 8px; border-top: 1px solid #e2e8f0; margin-top: 4px; }
    @media print { body { background: #ffffff; padding: 0; } .receipt { border: none; } }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div>
        <h1 class="brand">Velora Parfums — Payment Bill</h1>
        <p class="muted">Bill No: <strong>BILL-${b(e.orderId)}</strong> • Order: <strong>${b(e.orderId)}</strong></p>
        <p class="muted">Date: ${b(e.date||``)}${e.time?` • ${b(e.time)}`:``}</p>
      </div>
      <div class="badges">
        <span class="pay-badge">Bill: ${b(o.label)}</span>
        <span class="badge">${b(i)}</span>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <strong>Customer & Shipping</strong>
        <p class="muted">${b(f.fullName||`Customer`)}</p>
        ${f.address?`<p class="muted">${b(f.address)}, ${b(f.city||``)} ${b(f.state||``)} ${b(f.zip||``)}</p>`:``}
        ${f.phone?`<p class="muted">${b(f.phone)}</p>`:``}
        ${f.email?`<p class="muted">${b(f.email)}</p>`:``}
      </div>
      <div class="box">
        <strong>Payment & Billing</strong>
        <p class="muted">Method: ${b(e.paymentMethodName||`Online Payment`)}</p>
        ${e.paymentDetails?`<p class="muted">Ref: ${b(e.paymentDetails)}</p>`:``}
        <p class="muted">Bill Status: <strong>${b(o.label)}</strong></p>
        ${e.paidAt?`<p class="muted">Paid At: ${b(e.paidAt)}</p>`:``}
        ${e.shippingMethod?`<p class="muted">Shipping: ${b(e.shippingMethod)}</p>`:``}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${r}
      </tbody>
    </table>

    <div class="totals">
      ${e.subtotalAmount?`<div class="row"><span>Subtotal</span><span>${b(e.subtotalAmount)}</span></div>`:``}
      ${e.discountAmount?`<div class="row" style="color:#16a34a;"><span>Discount</span><span>-${b(e.discountAmount)}</span></div>`:``}
      ${e.shippingAmount?`<div class="row"><span>Shipping</span><span>${b(e.shippingAmount)}</span></div>`:``}
      <div class="row total-row">
        <span>Total</span>
        <span>${b(e.totalAmount||``)}</span>
      </div>
    </div>

    ${e.status===`cancelled`?`<div class="box" style="margin-top:16px;background:#fef2f2;border-color:#fecaca;color:#dc2626;">
            <strong>Cancelled</strong>: ${b(e.cancelReason||`Cancelled by customer`)}<br/>
            <span>${b(e.refundStatus||`Refund initiated`)}</span>
          </div>`:``}
  </div>
</body>
</html>`},S=(e,t)=>{if(!e)return;let n=x(e,t),r=new Blob([n],{type:`text/html;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`Velora-Receipt-${e.orderId||`order`}.html`,document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(i),1e3)},C=(e,t)=>{if(!e)return;let n=x(e,t),r=window.open(``,`_blank`,`width=760,height=860`);r?(r.document.open(),r.document.write(n),r.document.close(),r.focus(),setTimeout(()=>r.print(),250)):S(e,t)};export{s as a,l as c,p as d,y as f,n as h,o as i,d as l,g as m,C as n,h as o,_ as p,a as r,v as s,S as t,u};