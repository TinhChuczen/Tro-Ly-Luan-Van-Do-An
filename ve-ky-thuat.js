(function() {
  // 1. ĐỔI TÊN NÚT AN TOÀN (KHÔNG DÙNG body.innerHTML ĐỂ TRÁNH LÀM LIỆT NÚT BẤM KHÁC)
  function capNhatTenNut() {
    document.querySelectorAll('button').forEach(btn => {
      if (btn.textContent.includes('AI Viết Thành Bài Luận')) {
        btn.innerHTML = '🪄 AI Viết Luận & Vẽ Kỹ Thuật';
      }
    });
  }
  capNhatTenNut();
  setTimeout(capNhatTenNut, 1000);

  // 2. BẮT SÓNG & HIỂN THỊ BẢN VẼ SVG CỦA AI DƯỚI TRANG GIẤY
  setInterval(function() {
    document.querySelectorAll('textarea').forEach(el => {
      if (el.id === 'kt-rong' || el.id === 'kt-dai' || el.id === 'kt-tang') return;
      if (el.value && el.value.includes('<svg') && el.value.includes('</svg>')) {
        const match = el.value.match(/<svg[\s\S]*?<\/svg>/i);
        if (match) {
          let khungAiVe = document.getElementById('khung-ai-ve-hinh');
          if (!khungAiVe) {
            khungAiVe = document.createElement('div');
            khungAiVe.id = 'khung-ai-ve-hinh';
            khungAiVe.style.cssText = 'border: 2px dashed #7c3aed; border-radius: 8px; padding: 12px; margin: 12px auto; max-width: 960px; background: #ffffff; text-align: center;';
            el.parentNode.insertBefore(khungAiVe, el.nextSibling);
          }
          khungAiVe.innerHTML = `
            <div style="font-weight:bold; color:#6d28d9; margin-bottom:8px;">🎨 Bản Vẽ Kỹ Thuật Do AI Tạo Theo Yêu Cầu:</div>
            <div id="hop-svg-ai">${match[0]}</div>
            <button type="button" id="btn-tai-ai-png" style="margin-top:10px; background:#7c3aed; color:#fff; border:none; padding:7px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">💾 Tải Bản Vẽ AI (.PNG)</button>
          `;
          document.getElementById('btn-tai-ai-png').onclick = function() {
            const svgAi = document.querySelector('#hop-svg-ai svg');
            if (!svgAi) return;
            const clone = svgAi.cloneNode(true);
            clone.setAttribute('xmlns', 'http://w3.org');
            const svgData = new XMLSerializer().serializeToString(clone);
            const canvas = document.createElement('canvas');
            canvas.width = 1300;
            canvas.height = 760;
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = function() {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              const a = document.createElement('a');
              a.href = canvas.toDataURL('image/png');
              a.download = 'ban-ve-ky-thuat-ai.png';
              a.click();
            };
            img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
          };
          el.value = el.value.replace(/```svg|```html|```xml|```/gi, '').replace(match[0], '\n[✅ Đã xuất bản vẽ kỹ thuật ở khung bên dưới trang giấy]\n');
        }
      }
    });
  }, 1000);

  // 3. LẤY SỐ LIỆU BẢNG DƯỚI & GẮN LỆNH VẼ SVG KHI BẤM NÚT AI
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (btn && btn.textContent.includes('AI Viết Luận & Vẽ Kỹ Thuật')) {
      const loaiEl = document.getElementById('kt-loai');
      const tenLoai = loaiEl ? loaiEl.options[loaiEl.selectedIndex].text : 'Công trình xây dựng';
      const rong = document.getElementById('kt-rong') ? document.getElementById('kt-rong').value : '5';
      const dai = document.getElementById('kt-dai') ? document.getElementById('kt-dai').value : '20';
      const tang = document.getElementById('kt-tang') ? document.getElementById('kt-tang').value : '4';
      const thongTinBangDuoi = `(Thông số đang chọn ở bảng kỹ thuật: ${tenLoai}, Rộng B=${rong}m, Dài L=${dai}m, Quy mô ${tang} tầng)`;

      const inputs = document.querySelectorAll('textarea, input[type="text"]');
      inputs.forEach(inp => {
        if (inp.id === 'kt-rong' || inp.id === 'kt-dai' || inp.id === 'kt-tang') return;
        const val = inp.value || '';
        const tuKhoaVe = /(vẽ|mặt bằng|mặt cắt|sơ đồ|thiết kế|bản vẽ|công trình|kết cấu|kiến trúc|số liệu)/i;
        if (tuKhoaVe.test(val) && !val.includes('[YÊU CẦU SVG]')) {
          inp.value = val + `\n${thongTinBangDuoi}\n\n[YÊU CẦU SVG]: Hãy đóng vai Kỹ sư Thiết kế Xây dựng & Kiến trúc. Ngoài phần thuyết minh kỹ thuật chi tiết theo đúng thông số trên, BẮT BUỘC phải tự vẽ kèm 1 bản vẽ kỹ thuật 2D hoàn chỉnh bằng mã <svg viewBox="0 0 650 380" width="100%" style="background:#fff; border:1px solid #1e3a8a; margin:10px 0;">...</svg> có đầy đủ các thẻ <rect>, <line>, <text> thể hiện rõ hình dáng công trình, trục định vị, ký hiệu kích thước và chú thích tiếng Việt rõ ràng, không để trống thẻ svg.`;
          setTimeout(() => { inp.value = val; }, 1200);
        }
      });
    }
  }, true);

  // 4. TẠO KHUNG CÔNG CỤ VẼ KỸ THUẬT
  if (document.getElementById('khung-ho-so-ban-ve')) return;
  const container = document.createElement('div');
  container.id = 'khung-ho-so-ban-ve';
  container.style.cssText = 'border: 2px solid #1e3a8a; border-radius: 8px; padding: 15px; margin: 15px auto; max-width: 960px; background: #f8fafc; font-family: Arial, sans-serif; color: #0f172a; box-shadow: 0 2px 6px rgba(0,0,0,0.08);';
  
  container.innerHTML = `
    <h3 style="margin-top:0; color:#1e3a8a; font-size:17px;">🏗️ Công Cụ Vẽ Kỹ Thuật & Hồ Sơ Đồ Án Xây Dựng (Tự Động + AI)</h3>
    <p style="font-size:13px; color:#475569; margin-top:-6px;">💡 <b>Mẹo:</b> Chọn mẫu bên dưới để vẽ theo kích thước chuẩn, hoặc gõ yêu cầu vẽ bất kỳ công trình nào vào ô <b>Ý Tưởng Của Bạn</b> phía trên rồi bấm <b>AI Viết Luận & Vẽ Kỹ Thuật</b>.</p>
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap:10px; margin-bottom:12px;">
      <div>
        <label style="font-weight:bold; font-size:12px;">Loại công trình mẫu:</label>
        <select id="kt-loai" style="width:100%; padding:6px; border:1px solid #94a3b8; border-radius:4px;">
          <option value="nhapho">Nhà phố / Biệt thự</option>
          <option value="nhacap4">Nhà cấp 4 sân vườn</option>
          <option value="nhaxuong">Nhà xưởng / Kho bãi</option>
          <option value="caotang">Tòa nhà / Văn phòng</option>
        </select>
      </div>
      <div>
        <label style="font-weight:bold; font-size:12px;">Chiều rộng B (m):</label>
        <input type="number" id="kt-rong" value="5" min="3" max="100" style="width:100%; padding:6px; border:1px solid #94a3b8; border-radius:4px; box-sizing:border-box;">
      </div>
      <div>
        <label style="font-weight:bold; font-size:12px;">Chiều dài L (m):</label>
        <input type="number" id="kt-dai" value="20" min="5" max="200" style="width:100%; padding:6px; border:1px solid #94a3b8; border-radius:4px; box-sizing:border-box;">
      </div>
      <div>
        <label style="font-weight:bold; font-size:12px;">Số tầng cao:</label>
        <input type="number" id="kt-tang" value="4" min="1" max="30" style="width:100%; padding:6px; border:1px solid #94a3b8; border-radius:4px; box-sizing:border-box;">
      </div>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
      <button type="button" id="btn-ve-ngay" style="background:#1d4ed8; color:#fff; border:none; padding:7px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">📐 Xuất Bản Vẽ Mặt Bằng & Mặt Đứng</button>
      <button type="button" id="btn-tai-hoso" style="background:#047857; color:#fff; border:none; padding:7px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">💾 Tải Ảnh Bản Vẽ (.PNG)</button>
    </div>
    <div id="vung-hien-thi-ban-ve" style="background:#ffffff; border:1px solid #cbd5e1; padding:10px; overflow-x:auto; text-align:center;"></div>
  `;

  const dongDemTu = Array.from(document.querySelectorAll('div, p, span')).find(el => el.textContent && el.textContent.includes('Số từ / chữ Hán chương này'));
  if (dongDemTu && dongDemTu.parentNode) {
    dongDemTu.parentNode.insertBefore(container, dongDemTu.nextSibling);
  } else {
    document.body.appendChild(container);
  }

  // 5. HÀM VẼ DUY NHẤT (ĐÃ GỘP MẶT BẰNG CHI TIẾT + MẶT ĐỨNG CÓ MÁI & CỬA)
  function veHoSoKyThuat() {
    const loai = document.getElementById('kt-loai').value;
    const rong = parseFloat(document.getElementById('kt-rong').value) || 5;
    const dai = parseFloat(document.getElementById('kt-dai').value) || 20;
    const tang = parseInt(document.getElementById('kt-tang').value) || 1;
    const tenCT = { nhapho: 'NHÀ PHỐ / BIỆT THỰ', nhacap4: 'NHÀ CẤP 4', nhaxuong: 'NHÀ XƯỞNG', caotang: 'TÒA NHÀ CAO TẦNG' }[loai];
    const dt1San = (rong * dai).toFixed(1);
    const tongDT = (rong * dai * tang).toFixed(1);
    const caoTang = loai === 'nhaxuong' ? 7.5 : 3.6;
    const tongCao = (tang * caoTang).toFixed(1);

    const scale = Math.min(420 / dai, 130 / rong);
    const w = dai * scale, h = Math.max(45, rong * scale);
    const x0 = 110 + (420 - w) / 2, y0 = 40 + (130 - h) / 2;

    const chiTietMB = `
      <line x1="${x0 + w*0.35}" y1="${y0}" x2="${x0 + w*0.35}" y2="${y0 + h*0.7}" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="${x0 + w*0.68}" y1="${y0 + h*0.3}" x2="${x0 + w*0.68}" y2="${y0 + h}" stroke="#1e3a8a" stroke-width="1.8"/>
      <text x="${x0 + w*0.17}" y="${y0 + h/2 + 4}" font-size="10" font-weight="bold" fill="#1e3a8a" text-anchor="middle">P. Khách</text>
      <text x="${x0 + w*0.51}" y="${y0 + h/2 + 4}" font-size="10" font-weight="bold" fill="#1e3a8a" text-anchor="middle">${tang > 1 ? 'Cầu thang & Bếp' : 'Bếp & Ăn'}</text>
      <text x="${x0 + w*0.84}" y="${y0 + h/2 + 4}" font-size="10" font-weight="bold" fill="#1e3a8a" text-anchor="middle">P. Ngủ</text>
      <line x1="${x0}" y1="${y0 + h*0.3}" x2="${x0}" y2="${y0 + h*0.7}" stroke="#dc2626" stroke-width="4"/>
    `;

    let tangVe = '';
    const tH = Math.min(28, 125 / tang);
    const baseNha = 365;
    for (let i = 0; i < tang; i++) {
      const yT = baseNha - (i + 1) * tH;
      const cuaTang = i === 0 
        ? `<rect x="210" y="${yT + tH*0.25}" width="26" height="${tH*0.75}" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>`
        : `<rect x="210" y="${yT + tH*0.25}" width="26" height="${tH*0.5}" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>`;
      const cuaSoPhai = `<rect x="425" y="${yT + tH*0.25}" width="26" height="${tH*0.5}" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>`;
      
      tangVe += `
        <rect x="180" y="${yT}" width="300" height="${tH}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
        ${cuaTang}
        ${cuaSoPhai}
        <text x="330" y="${yT + tH/2 + 4}" font-size="10" fill="#0f172a" text-anchor="middle">Tầng ${i+1} (+${((i+1)*caoTang).toFixed(1)}m)</text>
      `;
    }

    const dinhNhaY = baseNha - tang * tH;
    const maiNha = loai === 'caotang'
      ? `<rect x="175" y="${dinhNhaY - 8}" width="310" height="8" fill="#334155"/>`
      : `<polygon points="165,${dinhNhaY} 330,${dinhNhaY - 28} 495,${dinhNhaY}" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>`;

    const ns = 'http://' + 'www.w3.org' + '/2000/svg';
    document.getElementById('vung-hien-thi-ban-ve').innerHTML = `
      <svg id="svg-ho-so-ky-thuat" xmlns="${ns}" width="100%" viewBox="0 0 660 420" style="max-width:660px; background:#fff; border:1px solid #94a3b8;">
        <text x="330" y="22" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">MẶT BẰNG & MẶT ĐỨNG KIẾN TRÚC: ${tenCT} (${rong}m x ${dai}m - ${tang} TẦNG)</text>
        <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#eff6ff" stroke="#0f172a" stroke-width="2.5"/>
        ${chiTietMB}
        <text x="${x0 + w/2}" y="${y0 + h + 15}" font-size="11" font-weight="bold" fill="#0284c7" text-anchor="middle">Mặt bằng: Dài L = ${dai}m | Rộng B = ${rong}m</text>
        ${maiNha}
        ${tangVe}
        <rect x="160" y="365" width="340" height="12" fill="#475569"/><text x="330" y="374" font-size="9" fill="#fff" text-anchor="middle">MÓNG BÊ TÔNG CỐT THÉP (±0.000)</text>
        <rect x="15" y="388" width="630" height="24" fill="#f1f5f9" stroke="#334155"/><text x="330" y="404" font-size="10" font-weight="bold" text-anchor="middle">Diện tích 1 sàn: ${dt1San} m² | Tổng sàn: ${tongDT} m² | Chiều cao công trình: ${tongCao} m</text>
      </svg>
    `;
  }

  document.getElementById('btn-ve-ngay').addEventListener('click', veHoSoKyThuat);
  document.getElementById('btn-tai-hoso').addEventListener('click', function() {
    const svgEl = document.getElementById('svg-ho-so-ky-thuat');
    if (!svgEl) return;
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://' + 'www.w3.org' + '/2000/svg');
    const svgData = new XMLSerializer().serializeToString(clone);
    const canvas = document.createElement('canvas');
    canvas.width = 1320;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = function() {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'ban-ve-ky-thuat.png';
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  });

  // 6. BỔ SUNG HƯỚNG DẪN VÀO BẢNG CẨM NANG
  setInterval(function() {
    if (document.getElementById('huong-dan-ve-kt-bo-sung')) return;
    const nutDaHieu = Array.from(document.querySelectorAll('button')).find(el => el.textContent && el.textContent.includes('Đã Hiểu'));
    if (nutDaHieu && nutDaHieu.parentNode) {
      const mucMoi = document.createElement('div');
      mucMoi.id = 'huong-dan-ve-kt-bo-sung';
      mucMoi.style.cssText = 'margin: 14px 0; padding: 12px; background: #eff6ff; border-left: 4px solid #1d4ed8; border-radius: 4px; color: #1e293b; font-size: 14px; line-height: 1.5; text-align: left;';
      mucMoi.innerHTML = `
        <h4 style="margin: 0 0 6px 0; color: #1e3a8a; font-size: 15px;">🏗️ 5. Vẽ Bản Vẽ Kỹ Thuật & Lập Hồ Sơ Đồ Án Xây Dựng</h4>
        <ul style="margin: 0; padding-left: 18px;">
          <li style="margin-bottom: 4px;"><b>Vẽ chuẩn theo kích thước thực tế:</b> Kéo xuống khung <b>Công Cụ Vẽ Kỹ Thuật</b> bên dưới trang viết chữ, chọn loại công trình mẫu, nhập <i>Chiều rộng B</i>, <i>Chiều dài L</i>, <i>Số tầng</i> ➔ bấm <b>📐 Xuất Bản Vẽ Mặt Bằng & Mặt Đứng</b> ➔ bấm <b>💾 Tải Ảnh Bản Vẽ (.PNG)</b> để chèn vào đồ án.</li>
          <li><b>Vẽ tự do mọi công trình bằng AI:</b> Nhập yêu cầu công trình đặc thù (cầu đường, thủy lợi, trạm điện...) vào ô <b>Ý Tưởng Của Bạn</b> ➔ bấm nút tím <b>🪄 AI Viết Luận & Vẽ Kỹ Thuật</b> để AI tự xuất bản vẽ 2D kèm bài thuyết minh.</li>
        </ul>
      `;
      nutDaHieu.parentNode.insertBefore(mucMoi, nutDaHieu);
    }
  }, 800);

  veHoSoKyThuat();
})();
