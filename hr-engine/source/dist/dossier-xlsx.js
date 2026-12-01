/* Minimal, dependency-free XLSX export. All textual cells are inline strings,
 * including values beginning with =, +, -, or @. No executable formulas. */
(function () {
  'use strict';
  const enc = new TextEncoder();
  const xml = value => String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const crcTable = Array.from({length:256}, (_, n) => {
    let c=n; for(let k=0;k<8;k++) c=(c&1)?0xedb88320^(c>>>1):c>>>1; return c>>>0;
  });
  function crc32(bytes) { let c=0xffffffff; for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0; }
  function header(length) {const bytes=new Uint8Array(length);return {bytes,view:new DataView(bytes.buffer)};}
  function concat(parts) {const result=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){result.set(p,at);at+=p.length;}return result;}
  function zip(files) {
    const chunks=[],directory=[];let offset=0;
    for(const [name,content] of files) {
      const filename=enc.encode(name),data=enc.encode(content),crc=crc32(data),local=header(30),lh=local.view;
      lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(12,33,true);lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,filename.length,true);
      chunks.push(local.bytes,filename,data);
      const central=header(46),ch=central.view;
      ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,33,true);ch.setUint32(16,crc,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);ch.setUint16(28,filename.length,true);ch.setUint32(42,offset,true);
      directory.push(central.bytes,filename);offset+=local.bytes.length+filename.length+data.length;
    }
    const central=concat(directory),end=header(22),ev=end.view;
    ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,central.length,true);ev.setUint32(16,offset,true);
    return concat([...chunks,central,end.bytes]);
  }
  function column(index){let result='';for(let n=index+1;n;n=Math.floor((n-1)/26))result=String.fromCharCode(65+(n-1)%26)+result;return result;}
  window.dossierWorkbookBytes = function(sheets) {
    if(!Array.isArray(sheets)||!sheets.length)throw new TypeError('sheets required');
    const used=new Set(),declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const safeName=(v,i)=>{let base=String(v||('Sheet '+(i+1))).replace(/[\\/*?:\[\]]/g,' ').replace(/^'+|'+$/g,'').slice(0,31)||('Sheet '+(i+1)),name=base,n=2;while(used.has(name.toLowerCase())){const suffix=' '+n++;name=base.slice(0,31-suffix.length)+suffix}used.add(name.toLowerCase());return name};
    const prepared=sheets.map((sheet,i)=>({name:safeName(sheet.name,i),rows:sheet.rows,layout:sheet.layout}));
    const worksheets=prepared.map((sheet,i)=>{
      if(!Array.isArray(sheet.rows)||sheet.rows.length>1048576)throw new RangeError('Invalid Excel rows');
      const official=sheet.layout==='timesheet';
      const widths=official?[27,28,32,...Array(31).fill(5),12,14,17,12,20,14]:[];
      for(const row of sheet.rows){
        if(!Array.isArray(row)||row.length>16384)throw new RangeError('Invalid Excel columns');
        if(!official)row.forEach((value,k)=>{
          const lines=String(value??'').split('\n');
          const longest=lines.reduce((max,line)=>Math.max(max,line.length),0);
          widths[k]=Math.max(widths[k]||12,Math.min(52,longest+4));
        });
      }
      if(!widths.length)widths.push(12);
      const cols='<cols>'+widths.map((w,k)=>'<col min="'+(k+1)+'" max="'+(k+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols>';
      const body=sheet.rows.map((row,j)=>{if(!Array.isArray(row)||row.length>16384)throw new RangeError('Invalid Excel columns');const r=j+1;const height=official?(r===1?30:r===7?72:r===8?58:r===9?20:r>9&&r<=sheet.rows.length-4?28:32):Math.min(390,Math.max(r===1?32:24,...row.map((value,k)=>String(value??'').split('\n').reduce((count,line)=>count+Math.max(1,Math.ceil((line.length+2)/Math.max(8,(widths[k]-3)*.85))),0)*16+6)));return '<row r="'+r+'" ht="'+height+'" customHeight="1">'+row.map((v,k)=>{const ref=column(k)+r;let st=official?(r===1?1:(r===7||r===8||r===9)?2:r>9&&r<=sheet.rows.length-4?(k<3?3:5):3):(r===1?2:3);if(typeof v==='number'&&Number.isFinite(v))return '<c r="'+ref+'" s="'+st+'"><v>'+v+'</v></c>';return '<c r="'+ref+'" s="'+st+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v==null?'':v)+'</t></is></c>'}).join('')+'</row>'}).join('');
      const last=sheet.rows.length, merges=official?['A1:AN1','B2:AN2','B3:AN3','B4:AN4','B5:AN5','B6:AN6','D7:AH7','AI7:AN7','D9:AH9','C'+(last-3)+':P'+(last-3),'Q'+(last-3)+':AN'+(last-3),'C'+(last-2)+':AN'+(last-2),'A'+(last-1)+':AN'+(last-1),'A'+last+':AN'+last]:[];
      const merge=merges.length?'<mergeCells count="'+merges.length+'">'+merges.map(m=>'<mergeCell ref="'+m+'"/>').join('')+'</mergeCells>':'';
      const views=official?'<sheetViews><sheetView workbookViewId="0"><pane xSplit="3" ySplit="9" topLeftCell="D10" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>':'<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>';
      return ['xl/worksheets/sheet'+(i+1)+'.xml',declaration+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'+views+cols+'<sheetData>'+body+'</sheetData>'+merge+'<pageMargins left="0.25" right="0.25" top="0.4" bottom="0.4" header="0.15" footer="0.15"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>'];
    });
    return zip([
      ['[Content_Types].xml',declaration+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+prepared.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],
      ['_rels/.rels',declaration+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml',declaration+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+prepared.map((s,i)=>'<sheet name="'+xml(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels',declaration+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+prepared.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml',declaration+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="14"/><color rgb="FF3D2054"/><name val="Arial"/></font><font><b/><sz val="10"/><color rgb="FF2C1739"/><name val="Arial"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEFE5F3"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF4DA"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FFD8D2DB"/></left><right style="thin"><color rgb="FFD8D2DB"/></right><top style="thin"><color rgb="FFD8D2DB"/></top><bottom style="thin"><color rgb="FFD8D2DB"/></bottom></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyAlignment="1" applyFill="1" applyBorder="1" applyFont="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      ...worksheets
    ]);
  };
  window.dossierXlsxBytes = function(rows,sheetName){return window.dossierWorkbookBytes([{name:sheetName||'მონაცემები',rows}]);};
  window.dossierDownloadWorkbook = function(sheets,filename,link){
    const bytes=window.dossierWorkbookBytes(sheets);
    const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const url=URL.createObjectURL(blob);
    const anchor=link||document.createElement('a');
    anchor.href=url;
    anchor.download=String(filename||'report.xlsx').replace(/[\\/]/g,'_').replace(/(?:\.xlsx)?$/i,'.xlsx');
    if(link){link.hidden=false;link.textContent='მომზადებული Excel-ის გახსნა ან ჩამოტვირთვა';}
    else document.body.appendChild(anchor);
    try{anchor.click()}finally{
      if(!link){anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
    }
    return ()=>{URL.revokeObjectURL(url);if(link){link.hidden=true;link.removeAttribute('href')}};
  };
  window.dossierDownloadXlsx = function(rows,filename,sheetName){
    return window.dossierDownloadWorkbook([{name:sheetName||'მონაცემები',rows}],filename||'dossier.xlsx');
  };
})();
