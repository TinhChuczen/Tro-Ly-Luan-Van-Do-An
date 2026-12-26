(function() {
  // 1. ĐỔI TÊN NÚT AN TOÀN
  function capNhatTenNut() {
    document.querySelectorAll('button').forEach(btn => {
      if (btn.textContent.includes('AI Viết Thành Bài Luận')) {
        btn.innerHTML = '🪄 AI Viết Luận & Vẽ Kỹ Thuật';
      }
    });
  }
  capNhatTenNut();
  setTimeout(capNhatTenNut, 1000);
// HIỆN THÔNG BÁO "ĐANG VẼ" RÕ RÀNG KHI BẤM NÚT
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (!btn) return;
    const tenNut = btn.textContent || '';
    if (tenNut.includes('Vẽ Nhanh') || tenNut.includes('AI Vẽ Công Trình')) {
      const vungVe = document.getElementById('vung-hien-thi-ban-ve');
      if (vungVe) {
        const dangVeHTML = '<div style="text-align:center; padding:50px 15px; font-size:18px; font-weight:bold; color:#b45309;">⏳ Đang vẽ bản vẽ kỹ thuật, vui lòng chờ trong giây lát...</div>';
        vungVe.innerHTML = dangVeHTML;

        // Giữ chữ "Đang vẽ" hiện rõ 0,6 giây cho nút Vẽ Nhanh rồi mới hiện hình
        if (tenNut.includes('Vẽ Nhanh')) {
          setTimeout(() => {
            const banVeVuaTao = vungVe.innerHTML;
            if (!banVeVuaTao.includes('Đang vẽ')) {
              vungVe.innerHTML = dangVeHTML;
              setTimeout(() => {
                vungVe.innerHTML = banVeVuaTao;
              }, 600);
            }
          }, 0);
        }
      }
    }
  }, true);
  
   // 2. BẮT SÓNG & HIỂN THỊ BẢN VẼ SVG CỦA AI NGAY VÀO KHUNG BẢN VẼ CHÍNH (TỰ ĐỘNG CĂN KHUNG & CỠ CHỮ)
  setInterval(function() {
    document.querySelectorAll('textarea').forEach(el => {
      if (el.id === 'kt-rong' || el.id === 'kt-dai' || el.id === 'kt-tang' || el.id === 'kt-mo-ta-rieng') return;
      if (el.value && el.value.includes('<svg') && el.value.includes('</svg>')) {
        const match = el.value.match(/<svg[\s\S]*?<\/svg>/i);
        if (match) {
          const vungVe = document.getElementById('vung-hien-thi-ban-ve');
          if (vungVe) {
                        if (el.getAttribute('data-svg-da-xuat') === match[0]) return;
            el.setAttribute('data-svg-da-xuat', match[0]);
            let svgClean = match[0];
            svgClean = svgClean.replace(/\\u003c/gi, '<').replace(/\\u003e/gi, '>').replace(/\\n/g, ' ').replace(/\\"/g, '"');
            svgClean = svgClean.replace(/fill=["']#(000|000000|0f172a|111827|1e293b|0a0f1c)["']/gi, 'fill="#ffffff"');
            if (!svgClean.includes('id="svg-ho-so-ky-thuat"')) {
              svgClean = svgClean.replace('<svg', `<svg id="svg-ho-so-ky-thuat" style="width:100%; height:auto; max-height:620px; display:block; margin:0 auto; background:#ffffff;"`);
            }
            vungVe.innerHTML = `
              <div style="font-size:12px; color:#6d28d9; font-weight:bold; margin-bottom:6px;">✨ Bản vẽ kỹ thuật được AI dựng theo mô tả yêu cầu của bạn:</div>
              ${svgClean}
            `;

            // TỰ ĐỘNG ĐIỀU PHỐI KHUNG HÌNH & CỠ CHỮ VỪA VẶN 100%
            setTimeout(() => {
              const svgEl = document.getElementById('svg-ho-so-ky-thuat');
              if (!svgEl) return;

              // 1. Tự điều chỉnh chữ quá dài hoặc quá to để không đè khung
              svgEl.querySelectorAll('text').forEach(t => {
                const noiDung = (t.textContent || '').trim();
                let fontSize = parseFloat(window.getComputedStyle(t).fontSize) || parseFloat(t.getAttribute('font-size')) || 11;
                if (fontSize > 14) t.style.fontSize = '13px';
                if (noiDung.length > 28) {
                  t.style.fontSize = '8.5px';
                } else if (noiDung.length > 18 && fontSize > 10) {
                  t.style.fontSize = '9.5px';
                }
                if (noiDung.length > 22 && !t.getAttribute('textLength')) {
                  t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
                }
              });

              // 2. Đo kích thước thực tế toàn bộ nét vẽ và tự căn lề viewBox chống cắt mép
              try {
                const bbox = svgEl.getBBox();
                if (bbox && bbox.width > 50 && bbox.height > 50) {
                  const pad = 24;
                  const vx = Math.floor(bbox.x - pad);
                  const vy = Math.floor(bbox.y - pad);
                  const vw = Math.ceil(bbox.width + pad * 2);
                  const vh = Math.ceil(bbox.height + pad * 2);
                  svgEl.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh}`);
                }
              } catch (err) {}
                                      // 2.3. Làm đậm nét tường, chữ ghi chú mờ & Tự gắn Khung Tên Chuẩn CAD dưới đáy (không bao giờ đè chữ)
              svgEl.querySelectorAll('rect, line, path, polygon').forEach(el => {
                const stroke = (el.getAttribute('stroke') || '').toLowerCase();
                if (['#cbd5e1', '#e2e8f0', '#94a3b8', '#d1d5db', 'lightgray', '#ccc'].includes(stroke)) {
                  el.setAttribute('stroke', '#334155');
                }
              });

           svgEl.querySelectorAll('text').forEach(t => {
                const fill = (t.getAttribute('fill') || '').toLowerCase();
                if (['#94a3b8', '#cbd5e1', '#64748b', '#9ca3af', 'gray', '#888', 'white', '#fff', '#ffffff'].includes(fill)) {
                  t.setAttribute('fill', '#1e293b');
                }
                if (!t.closest('#khung-ten-chuan-cad')) {
                  t.style.fill = '#0f172a';
                }
              });
// 2.4. Tự động xóa các lớp chữ trùng lặp (hiệu ứng bóng đôi của AI) gây nhòe nét khi in
              const danhSachChu = Array.from(svgEl.querySelectorAll('text'));
              const daTonTai = new Set();
              danhSachChu.forEach(t => {
                const txt = (t.textContent || '').trim();
                const x = Math.round(parseFloat(t.getAttribute('x')) || 0);
                const y = Math.round(parseFloat(t.getAttribute('y')) || 0);
                // Gom nhóm các chữ giống hệt nhau nằm lệch nhau dưới 4px
                const khoa = `${txt}_${Math.round(x / 4)}_${Math.round(y / 4)}`;
                if (txt && daTonTai.has(khoa)) {
                  t.remove();
                } else if (txt) {
                  daTonTai.add(khoa);
                }
              });
              try {
                const vb = (svgEl.getAttribute('viewBox') || '0 0 800 460').split(/[\s,]+/).map(Number);
                const vx = vb[0], vy = vb[1], vw = vb[2], vh = vb[3];
                const ktH = 44;
                const ktY = vy + vh + 6;
                const tenHienThi = (document.getElementById('kt-mo-ta-rieng')?.value.trim().replace(/^vẽ\s+/i, '') || 'BẢN VẼ THIẾT KẾ KỸ THUẬT CÔNG TRÌNH').toUpperCase().slice(0, 62);
                const fs = Math.max(9, Math.round(vw * 0.012));

                             const ns = 'http://' + 'www.w3.org' + '/2000/svg';
                const ktCu = svgEl.querySelector('#khung-ten-chuan-cad');
                if (ktCu) ktCu.remove(); 
                const gKhungTen = document.createElementNS(ns, 'g');
                gKhungTen.id = 'khung-ten-chuan-cad';
                gKhungTen.innerHTML = `
  
                  <rect x="${vx + 8}" y="${ktY}" width="${vw - 16}" height="${ktH}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
                  <line x1="${vx + vw * 0.65}" y1="${ktY}" x2="${vx + vw * 0.65}" y2="${ktY + ktH}" stroke="#0f172a" stroke-width="1.2"/>
                  <line x1="${vx + 8}" y1="${ktY + ktH / 2}" x2="${vx + vw - 8}" y2="${ktY + ktH / 2}" stroke="#0f172a" stroke-width="1"/>
                  <text x="${vx + 16}" y="${ktY + ktH * 0.34}" font-size="${fs}" font-weight="bold" fill="#0f172a">CÔNG TRÌNH: ${tenHienThi}</text>
                  <text x="${vx + 16}" y="${ktY + ktH * 0.82}" font-size="${fs * 0.92}" fill="#334155">THÔNG SỐ: Rộng B = ${document.getElementById('kt-rong')?.value || 5}m | Dài L = ${document.getElementById('kt-dai')?.value || 20}m | ${document.getElementById('kt-tang')?.value || 4} Tầng</text>
                  <text x="${vx + vw * 0.82}" y="${ktY + ktH * 0.34}" font-size="${fs}" font-weight="bold" fill="#1e3a8a" text-anchor="middle">HỒ SƠ ĐỒ ÁN KỸ THUẬT</text>
                  <text x="${vx + vw * 0.82}" y="${ktY + ktH * 0.82}" font-size="${fs * 0.92}" font-weight="bold" fill="#dc2626" text-anchor="middle">BẢN VẼ: KT-01 | TỶ LỆ 1:100</text>
                `;
                svgEl.appendChild(gKhungTen);
                svgEl.setAttribute('viewBox', `${vx} ${vy} ${vw} ${vh + ktH + 16}`);
              } catch (e) {}

            }, 60);

            vungVe.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          el.value = el.value.replace(/```svg|```html|```xml|```/gi, '').replace(match[0], '\n[✅ Đã xuất bản vẽ kỹ thuật vào khung Công Cụ Vẽ Kỹ Thuật bên dưới]\n');
        }
      }
    });
  }, 800);


  // 3. GỬI YÊU CẦU VẼ SVG KỸ THUẬT CAO CHO AI KHI BẤM NÚT TÍM HOẶC NÚT AI TỰ VẼ
  function kichHoatAiVe(laVeRieng) {
    const loaiEl = document.getElementById('kt-loai');
    const tenLoai = loaiEl ? loaiEl.options[loaiEl.selectedIndex].text : 'Công trình xây dựng';
    const rong = document.getElementById('kt-rong') ? document.getElementById('kt-rong').value : '5';
    const dai = document.getElementById('kt-dai') ? document.getElementById('kt-dai').value : '20';
    const tang = document.getElementById('kt-tang') ? document.getElementById('kt-tang').value : '4';
    const moTaRieng = document.getElementById('kt-mo-ta-rieng') ? document.getElementById('kt-mo-ta-rieng').value.trim() : '';

    const thongTin = `(Thông số: ${tenLoai}, Rộng B=${rong}m, Dài L=${dai}m, ${tang} tầng${moTaRieng ? '. Chi tiết yêu cầu: ' + moTaRieng : ''})`;
    const lenhChuan = `\n${thongTin}\n\n[YÊU CẦU SVG]: Hãy đóng vai Kỹ sư Thiết kế Xây dựng & Kiến trúc AutoCAD. BẮT BUỘC vẽ 1 bản vẽ kỹ thuật 2D chuẩn xác, sắc nét trên NỀN TRẮNG IN ẤN bằng mã <svg viewBox="0 0 800 460" width="100%" style="background:#ffffff;">...</svg>. Quy định bắt buộc: 1) Nền màu trắng (#ffffff), nét tường bao ngoài dày 2.5px màu đen (#0f172a), vách ngăn dày 1.5px màu đen, chữ màu đen đậm rõ nét. 2) Hệ trục định vị (vòng tròn A, B, C và 1, 2, 3, 4 nét đứt đỏ). 3) Đường kích thước (dim) ghi kích thước tổng B=${rong}m, L=${dai}m và các bước trục sao cho tổng các bước trục PHẢI BẰNG ĐÚNG kích thước tổng. 4) Có ký hiệu cửa đi (cung mở 90 độ), cầu thang và vật liệu. 5) KHÔNG cần vẽ khung tên bên trong bản vẽ, để trống phần đáy.`;
    const inputs = document.querySelectorAll('textarea, input[type="text"]');
    inputs.forEach(inp => {
      if (['kt-rong', 'kt-dai', 'kt-tang', 'kt-mo-ta-rieng'].includes(inp.id)) return;
      const val = inp.value || '';
      const tuKhoaVe = /(vẽ|mặt bằng|mặt cắt|sơ đồ|thiết kế|bản vẽ|công trình|kết cấu|kiến trúc|số liệu|cầu|đường|xưởng|nhà)/i;
      if ((laVeRieng || tuKhoaVe.test(val) || moTaRieng !== '') && !val.includes('[YÊU CẦU SVG]')) {
        const goc = val || (moTaRieng ? `Thiết kế kỹ thuật: ${moTaRieng}` : `Thiết kế kỹ thuật ${tenLoai}`);
        inp.value = goc + lenhChuan;
        setTimeout(() => { inp.value = goc; }, 1500);
      }
    });
  }

  document.addEventListener('click', function(e) {
    const btn = e.target.closest('button');
    if (btn && btn.textContent.includes('AI Viết Luận & Vẽ Kỹ Thuật')) {
      kichHoatAiVe(false);
    }
  }, true);

  // 4. TẠO KHUNG CÔNG CỤ VẼ KỸ THUẬT CHUYÊN NGHIỆP
  if (document.getElementById('khung-ho-so-ban-ve')) return;
  const container = document.createElement('div');
  container.id = 'khung-ho-so-ban-ve';
  container.style.cssText = 'border: 2px solid #1e3a8a; border-radius: 8px; padding: 15px; margin: 15px auto; max-width: 960px; background: #f8fafc; font-family: Arial, sans-serif; color: #0f172a; box-shadow: 0 2px 6px rgba(0,0,0,0.08);';
  
  container.innerHTML = `
    <h3 style="margin-top:0; color:#1e3a8a; font-size:17px;">🏗️ Công Cụ Vẽ Kỹ Thuật & Hồ Sơ Đồ Án Xây Dựng (Chuẩn CAD + AI Tự Do)</h3>
    
    <!-- Hàng 1: Thông số kích thước chuẩn -->
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap:10px; margin-bottom:10px;">
      <div>
        <label style="font-weight:bold; font-size:12px;">Loại công trình mẫu:</label>
        <select id="kt-loai" style="width:100%; padding:6px; border:1px solid #94a3b8; border-radius:4px;">
          <option value="nhapho">Nhà phố / Biệt thự</option>
          <option value="nhacap4">Nhà cấp 4 sân vườn</option>
          <option value="nhaxuong">Nhà xưởng khung thép</option>
          <option value="caotang">Tòa nhà cao tầng</option>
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

    <!-- Hàng 2: Ô mô tả công trình bất kỳ theo ý người dùng + Nút chọn mẫu nhanh -->
    <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; padding:10px; margin-bottom:10px;">
      <div style="font-size:12px; font-weight:bold; color:#1e40af; margin-bottom:6px;">🎯 Vẽ công trình tùy ý (Chọn gợi ý nhanh hoặc tự gõ yêu cầu chi tiết bên dưới):</div>
      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
              <button type="button" class="btn-goi-y-kt" data-text="Vẽ mặt bằng bố trí công năng 3 phòng ngủ, gara ô tô, giếng trời giữa nhà, có trục định vị và đường kích thước" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🏠 Biệt thự 3 P.Ngủ + Gara</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ mặt cắt ngang cầu dầm bê tông cốt thép nhịp 24m, mặt cầu rộng 12m, 2 làn xe, mố trụ và móng cọc khoan nhồi" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🌉 Mặt cắt cầu BTCT</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ khung kèo thép tiền chế nhà xưởng nhịp 24m, bước cột 6m, có cửa trời thông gió và cầu trục 5 tấn" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🏭 Khung kèo thép nhà xưởng</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ mặt cắt ngang kênh mương thủy lợi hình thang bê tông, bề rộng đáy 3m, mái taluy 1:1.5, cao trình mực nước thiết kế" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">💧 Kênh mương thủy lợi</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ bản vẽ chi tiết trục bậc cơ khí 2D gồm rãnh then, đoạn lắp ổ lăn, ren đầu trục, ký hiệu nhám bề mặt và dung sai kích thước" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">⚙️ Chi tiết trục cơ khí</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ sơ đồ nguyên lý mạch điện điều khiển động cơ không đồng bộ 3 pha quay thuận nghịch dùng khởi động từ kép và rơ le nhiệt" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">⚡ Mạch điện động cơ 3 pha</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ mặt cắt ngang kết cấu áo đường mềm ô tô 2 làn xe rộng 11m, dải phân cách giữa, vỉa hè lát gạch, rãnh thoát nước và các lớp nền đường" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🛣️ Mặt cắt đường giao thông</button>
        <button type="button" class="btn-goi-y-kt" data-text="Vẽ sơ đồ quy trình công nghệ hệ thống xử lý nước thải sinh hoạt công suất 500m3/ngày đêm gồm bể điều hòa, bể Aerotank, bể lắng và khử trùng" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">♻️ Sơ đồ xử lý nước thải</button>
     <button type="button" class="btn-goi-y-kt" data-text="Vẽ sơ đồ động và mặt cắt hộp giảm tốc bánh răng trụ 2 cấp gồm trục vào, trục trung gian, trục ra, bánh răng ăn khớp và ổ bi" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🔩 Hộp giảm tốc 2 cấp</button>
     <button type="button" class="btn-goi-y-kt" data-text="Vẽ sơ đồ một sợi tủ điện phân phối tổng hạ thế 0.4kV gồm máy cắt tổng ACB, thanh cái đồng, các aptomat nhánh MCCB, đồng hồ đo và tiếp địa" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🔌 Sơ đồ tủ điện hạ thế</button>
     <button type="button" class="btn-goi-y-kt" data-text="Vẽ mặt bằng tổ chức giao thông nút giao vòng xuyến 4 nhánh đường có đảo dẫn hướng, vạch kẻ đường đi bộ, bán kính rẽ và biển báo" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🚦 Nút giao vòng xuyến</button>
     <button type="button" class="btn-goi-y-kt" data-text="Vẽ mặt cắt chi tiết đài móng cọc bê tông cốt thép 4 cọc ép, bố trí thép chủ, thép đai, lớp bê tông lót và cổ cột" style="font-size:11px; background:#fff; border:1px solid #93c5fd; padding:4px 8px; border-radius:4px; cursor:pointer;">🏗️ Chi tiết đài móng cọc</button>
      </div>
      <input type="text" id="kt-mo-ta-rieng" placeholder="Nhập mô tả công trình muốn AI vẽ (VD: Mặt bằng nhà 2 tầng có sân vườn, bể bơi, cầu thang chữ U...)" style="width:100%; padding:7px 10px; border:1px solid #93c5fd; border-radius:4px; box-sizing:border-box; font-size:13px;">
    </div>

    <!-- Hàng 3: Các nút điều khiển -->
    <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
      <button type="button" id="btn-ve-ngay" style="background:#1d4ed8; color:#fff; border:none; padding:8px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">📐 Vẽ Nhanh Theo Mẫu (Chuẩn CAD)</button>
      <button type="button" id="btn-ai-ve-rieng" style="background:#7c3aed; color:#fff; border:none; padding:8px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">✨ AI Vẽ Công Trình Theo Mô Tả</button>
      <button type="button" id="btn-tai-hoso" style="background:#047857; color:#fff; border:none; padding:8px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">💾 Tải Ảnh Bản Vẽ (.PNG)</button>
         <button type="button" id="btn-tai-pdf" style="background:#b91c1c; color:#fff; border:none; padding:8px 14px; border-radius:4px; font-weight:bold; cursor:pointer;">📕 Tải Bản Vẽ (.PDF)</button>
    </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; background:#e2e8f0; padding:6px 10px; border-radius:4px 4px 0 0; border:1px solid #cbd5e1; border-bottom:none; font-size:12px;">
      <span style="font-weight:bold; color:#334155;">🛠️ Xem chi tiết trên khung:</span>
      <div style="display:flex; flex-wrap:wrap; gap:5px;">
        <button type="button" id="btn-zoom-in" style="background:#fff; border:1px solid #94a3b8; padding:3px 9px; border-radius:4px; cursor:pointer; font-weight:bold;">🔍 Phóng to (+)</button>
        <button type="button" id="btn-zoom-out" style="background:#fff; border:1px solid #94a3b8; padding:3px 9px; border-radius:4px; cursor:pointer; font-weight:bold;">🔎 Thu nhỏ (-)</button>
        <button type="button" id="btn-xoay-90" style="background:#fff; border:1px solid #94a3b8; padding:3px 9px; border-radius:4px; cursor:pointer; font-weight:bold;">🔄 Xoay 90°</button>
        <button type="button" id="btn-reset-view" style="background:#1e293b; color:#fff; border:none; padding:3px 9px; border-radius:4px; cursor:pointer; font-weight:bold;">🎯 Mặc định</button>
      </div>
    </div>


    <div id="vung-hien-thi-ban-ve" style="background:#ffffff; border:1px solid #cbd5e1; padding:10px; overflow-x:auto; text-align:center;"></div>
  `;

  const dongDemTu = Array.from(document.querySelectorAll('div, p, span')).find(el => el.textContent && el.textContent.includes('Số từ / chữ Hán chương này'));
  if (dongDemTu && dongDemTu.parentNode) {
    dongDemTu.parentNode.insertBefore(container, dongDemTu.nextSibling);
  } else {
    document.body.appendChild(container);
  }

  // Gắn sự kiện cho các nút gợi ý nhanh
  container.querySelectorAll('.btn-goi-y-kt').forEach(btn => {
    btn.addEventListener('click', function() {
      document.getElementById('kt-mo-ta-rieng').value = this.getAttribute('data-text');
    });
  });

  // Gắn sự kiện cho nút "AI Vẽ Công Trình Theo Mô Tả" -> Tự kích hoạt nút AI của trang
  document.getElementById('btn-ai-ve-rieng').addEventListener('click', function() {
    const moTa = document.getElementById('kt-mo-ta-rieng').value.trim();
    if (!moTa) {
      alert('Vui lòng chọn một mẫu gợi ý nhanh hoặc nhập mô tả công trình bạn muốn vẽ vào ô phía trên!');
      document.getElementById('kt-mo-ta-rieng').focus();
      return;
    }
    kichHoatAiVe(true);
    const nutAiChinh = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('AI Viết Luận & Vẽ Kỹ Thuật'));
    if (nutAiChinh) {
      nutAiChinh.click();
    } else {
      alert('Đã nạp yêu cầu vẽ! Bạn hãy bấm nút màu tím "AI Viết Luận & Vẽ Kỹ Thuật" phía trên để AI bắt đầu vẽ.');
    }
  });

  // 5. HÀM VẼ CHUẨN CAD (CÓ LƯỚI TRỤC, KÍCH THƯỚC DIM, CẦU THANG, CỬA QUAY, KHUNG TÊN)
  function veHoSoKyThuat() {
    const loai = document.getElementById('kt-loai').value;
    const rong = parseFloat(document.getElementById('kt-rong').value) || 5;
    const dai = parseFloat(document.getElementById('kt-dai').value) || 20;
    const tang = parseInt(document.getElementById('kt-tang').value) || 1;
    const tenCT = { nhapho: 'NHÀ PHỐ / BIỆT THỰ', nhacap4: 'NHÀ CẤP 4 SÂN VƯỜN', nhaxuong: 'NHÀ XƯỞNG KHUNG THÉP', caotang: 'TÒA NHÀ CAO TẦNG' }[loai];
    const dt1San = (rong * dai).toFixed(1);
    const tongDT = (rong * dai * tang).toFixed(1);
    const caoTang = loai === 'nhaxuong' ? 7.5 : 3.6;
    const tongCao = (tang * caoTang).toFixed(1);

    // Tọa độ Mặt Bằng chuẩn CAD
    const scale = Math.min(440 / dai, 115 / rong);
    const w = dai * scale, h = Math.max(48, rong * scale);
    const x0 = 130 + (440 - w) / 2, y0 = 62;
    const x1 = x0, x2 = x0 + w * 0.35, x3 = x0 + w * 0.68, x4 = x0 + w;

    // Lưới trục định vị (Trục 1, 2, 3, 4 và Trục A, B) + Đường kích thước
    const luoiTrucMB = `
      <line x1="${x1}" y1="42" x2="${x1}" y2="${y0 + h + 22}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4,2"/>
      <circle cx="${x1}" cy="34" r="8" fill="#fff" stroke="#dc2626" stroke-width="1.2"/><text x="${x1}" y="38" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">1</text>
      <line x1="${x2}" y1="42" x2="${x2}" y2="${y0 + h + 22}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4,2"/>
      <circle cx="${x2}" cy="34" r="8" fill="#fff" stroke="#dc2626" stroke-width="1.2"/><text x="${x2}" y="38" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">2</text>
      <line x1="${x3}" y1="42" x2="${x3}" y2="${y0 + h + 22}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4,2"/>
      <circle cx="${x3}" cy="34" r="8" fill="#fff" stroke="#dc2626" stroke-width="1.2"/><text x="${x3}" y="38" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">3</text>
      <line x1="${x4}" y1="42" x2="${x4}" y2="${y0 + h + 22}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4,2"/>
      <circle cx="${x4}" cy="34" r="8" fill="#fff" stroke="#dc2626" stroke-width="1.2"/><text x="${x4}" y="38" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">4</text>

      <line x1="${x0 - 25}" y1="${y0}" x2="${x4 + 15}" y2="${y0}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4,2"/>
      <circle cx="${x0 - 33}" cy="${y0}" r="8" fill="#fff" stroke="#dc2626" stroke-width="1.2"/><text x="${x0 - 33}" y="${y0 + 3}" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">B</text>
      <line x1="${x0 - 25}" y1="${y0 + h}" x2="${x4 + 15}" y2="${y0 + h}" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="4,2"/>
      <circle cx="${x0 - 33}" cy="${y0 + h}" r="8" fill="#fff" stroke="#dc2626" stroke-width="1.2"/><text x="${x0 - 33}" y="${y0 + h + 3}" font-size="9" font-weight="bold" fill="#dc2626" text-anchor="middle">A</text>

      <line x1="${x0}" y1="${y0 + h + 15}" x2="${x4}" y2="${y0 + h + 15}" stroke="#0284c7" stroke-width="1"/>
      <text x="${(x0 + x4)/2}" y="${y0 + h + 12}" font-size="9" font-weight="bold" fill="#0284c7" text-anchor="middle">L = ${(dai*1000).toFixed(0)} mm (${dai}m)</text>
      <text x="${x0 - 12}" y="${y0 + h/2}" font-size="9" font-weight="bold" fill="#0284c7" text-anchor="end">B=${rong}m</text>
    `;

    // Chi tiết kiến trúc bên trong mặt bằng
    const chiTietMB = loai === 'nhaxuong' ? `
      <rect x="${x1 - 3}" y="${y0 - 3}" width="6" height="6" fill="#0f172a"/><rect x="${x2 - 3}" y="${y0 - 3}" width="6" height="6" fill="#0f172a"/>
      <rect x="${x3 - 3}" y="${y0 - 3}" width="6" height="6" fill="#0f172a"/><rect x="${x4 - 3}" y="${y0 - 3}" width="6" height="6" fill="#0f172a"/>
      <rect x="${x1 - 3}" y="${y0 + h - 3}" width="6" height="6" fill="#0f172a"/><rect x="${x2 - 3}" y="${y0 + h - 3}" width="6" height="6" fill="#0f172a"/>
      <rect x="${x3 - 3}" y="${y0 + h - 3}" width="6" height="6" fill="#0f172a"/><rect x="${x4 - 3}" y="${y0 + h - 3}" width="6" height="6" fill="#0f172a"/>
      <text x="${(x0 + x4)/2}" y="${y0 + h/2 + 4}" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="middle">KHU SẢN XUẤT & KHO CHỨA HÀNG (${dt1San} m²)</text>
    ` : `
      <line x1="${x2}" y1="${y0}" x2="${x2}" y2="${y0 + h*0.68}" stroke="#1e3a8a" stroke-width="1.6"/>
      <line x1="${x3}" y1="${y0 + h*0.32}" x2="${x3}" y2="${y0 + h}" stroke="#1e3a8a" stroke-width="1.6"/>
      ${tang > 1 ? `<rect x="${x2 + 6}" y="${y0 + 4}" width="26" height="${h*0.42}" fill="#e2e8f0" stroke="#475569" stroke-width="1"/><line x1="${x2 + 6}" y1="${y0 + h*0.14}" x2="${x2 + 32}" y2="${y0 + h*0.14}" stroke="#475569" stroke-width="0.8"/><line x1="${x2 + 6}" y1="${y0 + h*0.28}" x2="${x2 + 32}" y2="${y0 + h*0.28}" stroke="#475569" stroke-width="0.8"/>` : ''}
      <path d="M ${x0} ${y0 + h*0.3} L ${x0 + 14} ${y0 + h*0.3} A 14 14 0 0 1 ${x0} ${y0 + h*0.3 + 14}" fill="none" stroke="#dc2626" stroke-width="1.3"/>
      <text x="${(x1 + x2)/2}" y="${y0 + h/2 + 4}" font-size="10" font-weight="bold" fill="#1e3a8a" text-anchor="middle">P. Khách</text>
      <text x="${(x2 + x3)/2}" y="${y0 + h/2 + 4}" font-size="10" font-weight="bold" fill="#1e3a8a" text-anchor="middle">${tang > 1 ? 'Cầu thang & Bếp' : 'Bếp & Ăn'}</text>
      <text x="${(x3 + x4)/2}" y="${y0 + h/2 + 4}" font-size="10" font-weight="bold" fill="#1e3a8a" text-anchor="middle">P. Ngủ + WC</text>
    `;

    // Mặt Đứng Kiến Trúc + Ký hiệu cao độ
    let tangVe = '';
    const tH = Math.min(28, 130 / tang);
    const baseNha = 375;
    for (let i = 0; i < tang; i++) {
      const yT = baseNha - (i + 1) * tH;
      const caoDo = ((i + 1) * caoTang).toFixed(2);
      const cuaTrai = i === 0 
        ? `<rect x="195" y="${yT + tH*0.2}" width="26" height="${tH*0.8}" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>`
        : `<rect x="195" y="${yT + tH*0.25}" width="26" height="${tH*0.5}" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>`;
      const cuaPhai = `<rect x="405" y="${yT + tH*0.25}" width="26" height="${tH*0.5}" fill="#bae6fd" stroke="#0369a1" stroke-width="1.2"/>`;
      
      tangVe += `
        <rect x="165" y="${yT}" width="295" height="${tH}" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>
        ${cuaTrai}
        ${cuaPhai}
        <text x="312" y="${yT + tH/2 + 4}" font-size="10" fill="#0f172a" text-anchor="middle">Tầng ${i+1}</text>
        <line x1="465" y1="${yT}" x2="515" y2="${yT}" stroke="#64748b" stroke-width="0.8" stroke-dasharray="3,2"/>
        <text x="518" y="${yT + 3}" font-size="9" font-weight="bold" fill="#0f172a">+${caoDo}</text>
      `;
    }

    const dinhNhaY = baseNha - tang * tH;
    const maiNha = loai === 'caotang'
      ? `<rect x="160" y="${dinhNhaY - 8}" width="305" height="8" fill="#334155"/>`
      : loai === 'nhaxuong'
      ? `<polygon points="155,${dinhNhaY} 312,${dinhNhaY - 24} 470,${dinhNhaY}" fill="#cbd5e1" stroke="#334155" stroke-width="2"/><rect x="285" y="${dinhNhaY - 31}" width="55" height="7" fill="#94a3b8" stroke="#334155"/>`
      : `<polygon points="150,${dinhNhaY} 312,${dinhNhaY - 28} 475,${dinhNhaY}" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>`;

    const ns = 'http://' + 'www.w3.org' + '/2000/svg';
    const vungVe = document.getElementById('vung-hien-thi-ban-ve');
    vungVe.innerHTML = `
      <svg id="svg-ho-so-ky-thuat" xmlns="${ns}" width="100%" viewBox="0 0 740 450" style="display:block; margin:0 auto; max-width:740px; background:#fff; border:1.5px solid #0f172a;">
        <text x="370" y="20" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">BẢN VẼ KIẾN TRÚC & KẾT CẤU: ${tenCT} (${rong}m x ${dai}m - ${tang} TẦNG)</text>
        ${luoiTrucMB}
        <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#eff6ff" stroke="#0f172a" stroke-width="2.4"/>
        ${chiTietMB}
        <text x="${(x0 + x4)/2}" y="${y0 + h + 30}" font-size="10" font-weight="bold" fill="#334155" text-anchor="middle">MẶT BẰNG TẦNG ĐIỂN HÌNH (TỶ LỆ 1:100)</text>
        ${maiNha}
        ${tangVe}
        <rect x="145" y="375" width="335" height="12" fill="#475569"/><text x="312" y="384" font-size="9" fill="#fff" text-anchor="middle">MÓNG BĂNG BTCT (±0.000)</text>
        <text x="518" y="378" font-size="9" font-weight="bold" fill="#dc2626">±0.000</text>
        <text x="312" y="401" font-size="10" font-weight="bold" fill="#334155" text-anchor="middle">MẶT ĐỨNG TRỤC 1 - 4</text>
        <rect x="10" y="410" width="480" height="32" fill="#f8fafc" stroke="#0f172a" stroke-width="1.2"/>
        <text x="20" y="423" font-size="9.5" font-weight="bold" fill="#0f172a">THÔNG SỐ: DT 1 sàn = ${dt1San} m² | Tổng DT sàn = ${tongDT} m² | Cao = ${tongCao} m</text>
        <text x="20" y="436" font-size="9" fill="#334155">Kết cấu: Khung BTCT chịu lực / Tường xây gạch chỉ vữa XM M75</text>
        <rect x="490" y="410" width="240" height="32" fill="#eff6ff" stroke="#0f172a" stroke-width="1.2"/>
        <text x="610" y="423" font-size="9.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">ĐỒ ÁN THIẾT KẾ KỸ THUẬT</text>
        <text x="610" y="436" font-size="9" fill="#0f172a" text-anchor="middle">Bản vẽ: KT-01 | Tỷ lệ: 1/100</text>
      </svg>
    `;
  }

    document.getElementById('btn-ve-ngay').addEventListener('click', veHoSoKyThuat);

  document.getElementById('btn-tai-hoso').addEventListener('click', function() {
    const svgEl = document.getElementById('svg-ho-so-ky-thuat');
    if (!svgEl) {
      alert('Chưa có bản vẽ! Vui lòng bấm vẽ trước khi tải.');
      return;
    }

    const btnTai = this;
    const textGoc = btnTai.innerHTML;
    btnTai.innerHTML = '⏳ Đang xuất tệp ảnh...';
    btnTai.disabled = true;

    const khoiPhucNut = () => {
      btnTai.innerHTML = textGoc;
      btnTai.disabled = false;
    };

    try {
      const clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', 'http://' + 'www.w3.org' + '/2000/svg');

      // Tự động tính kích thước xuất ảnh sắc nét gấp đôi (2x) theo đúng tỷ lệ viewBox thực tế
      const vb = (svgEl.getAttribute('viewBox') || '0 0 800 500').split(/[\s,]+/).map(Number);
      const outW = Math.max(1200, Math.round((vb[2] || 800) * 2));
      const outH = Math.max(750, Math.round((vb[3] || 500) * 2));
      clone.setAttribute('width', outW);
      clone.setAttribute('height', outH);

      let svgData = new XMLSerializer().serializeToString(clone);
      svgData = svgData.replace(/&(?!(amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;))/g, '&amp;');

      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');

      const img = new Image();
      img.onload = function() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);

        canvas.toBlob(function(blob) {
          if (!blob) {
            alert('Trình duyệt không xuất được ảnh. Vui lòng mở bằng Chrome hoặc Safari!');
            khoiPhucNut();
            return;
          }
          const pngUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = 'ban-ve-ky-thuat-chuan.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(pngUrl), 2000);
          khoiPhucNut();
        }, 'image/png');
      };

      img.onerror = function() {
        URL.revokeObjectURL(url);
        const fallbackBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const fallbackUrl = URL.createObjectURL(fallbackBlob);
        const a = document.createElement('a');
        a.href = fallbackUrl;
        a.download = 'ban-ve-ky-thuat-chuan.svg';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(fallbackUrl), 2000);
        khoiPhucNut();
      };

      img.src = url;
    } catch (err) {
      alert('Lỗi xuất tệp: ' + err.message);
      khoiPhucNut();
    }
  });
    // ĐIỀU KHIỂN XOAY & THU PHÓNG TRỰC TIẾP TRÊN KHUNG BẢN VẼ
  let tyLeZoom = 1;
  let gocXoay = 0;

  function apDungGocNhin() {
    const svgEl = document.getElementById('svg-ho-so-ky-thuat');
    if (!svgEl) return;
    svgEl.style.transformOrigin = 'center center';
    svgEl.style.transition = 'transform 0.2s ease';
    svgEl.style.transform = `scale(${tyLeZoom}) rotate(${gocXoay}deg)`;
    const vungVe = document.getElementById('vung-hien-thi-ban-ve');
    if (vungVe) {
      vungVe.style.padding = (gocXoay % 180 !== 0) ? '90px 12px' : '12px';
    }
  }

  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    tyLeZoom = Math.min(2.5, +(tyLeZoom + 0.2).toFixed(1));
    apDungGocNhin();
  });

  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    tyLeZoom = Math.max(0.5, +(tyLeZoom - 0.2).toFixed(1));
    apDungGocNhin();
  });

  document.getElementById('btn-xoay-90').addEventListener('click', () => {
    gocXoay = (gocXoay + 90) % 360;
    apDungGocNhin();
  });

  document.getElementById('btn-reset-view').addEventListener('click', () => {
    tyLeZoom = 1;
    gocXoay = 0;
    apDungGocNhin();
  });

  document.getElementById('btn-ve-ngay').addEventListener('click', () => { tyLeZoom = 1; gocXoay = 0; });

  // XUẤT & TẢI BẢN VẼ ĐỊNH DẠNG PDF CHUẨN A4 NGANG
  document.getElementById('btn-tai-pdf').addEventListener('click', function() {
    const svgEl = document.getElementById('svg-ho-so-ky-thuat');
    if (!svgEl) {
      alert('Chưa có bản vẽ! Vui lòng bấm vẽ trước khi tải PDF.');
      return;
    }

    const btnPdf = this;
    const textGoc = btnPdf.innerHTML;
    btnPdf.innerHTML = '⏳ Đang tạo PDF...';
    btnPdf.disabled = true;

    const khoiPhucNut = () => {
      btnPdf.innerHTML = textGoc;
      btnPdf.disabled = false;
    };

    try {
      const clone = svgEl.cloneNode(true);
      clone.removeAttribute('style');
      clone.setAttribute('xmlns', 'http://' + 'www.w3.org' + '/2000/svg');

      const vb = (svgEl.getAttribute('viewBox') || '0 0 800 500').split(/[\s,]+/).map(Number);
      const outW = Math.max(1400, Math.round((vb[2] || 800) * 2));
      const outH = Math.max(880, Math.round((vb[3] || 500) * 2));
      clone.setAttribute('width', outW);
      clone.setAttribute('height', outH);

      let svgData = new XMLSerializer().serializeToString(clone);
      svgData = svgData.replace(/&(?!(amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;))/g, '&amp;');

      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');

      const img = new Image();
      img.onload = function() {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);

        const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.96);
        const binStr = atob(jpegDataUrl.split(',')[1]);
        const imgBytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) imgBytes[i] = binStr.charCodeAt(i);

        const pageW = 842, pageH = 595, margin = 28;
        const maxW = pageW - margin * 2, maxH = pageH - margin * 2;
        const ratio = Math.min(maxW / outW, maxH / outH);
        const drawW = (outW * ratio).toFixed(2);
        const drawH = (outH * ratio).toFixed(2);
        const posX = ((pageW - drawW) / 2).toFixed(2);
        const posY = ((pageH - drawH) / 2).toFixed(2);

        const enc = new TextEncoder();
        const streamCmd = `q ${drawW} 0 0 ${drawH} ${posX} ${posY} cm /Im0 Do Q\n`;
        const p1 = enc.encode('%PDF-1.4\n');
        const o1 = enc.encode('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
        const o2 = enc.encode('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
        const o3 = enc.encode(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
        const o4Head = enc.encode(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${outW} /Height ${outH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`);
        const o4Tail = enc.encode('\nendstream\nendobj\n');
        const o5 = enc.encode(`5 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);

        const chunks = [p1, o1, o2, o3, o4Head, imgBytes, o4Tail, o5];
        const offsets = [];
        offsets.push(p1.length);
        offsets.push(offsets[0] + o1.length);
        offsets.push(offsets[1] + o2.length);
        offsets.push(offsets[2] + o3.length);
        offsets.push(offsets[3] + o4Head.length + imgBytes.length + o4Tail.length);
        const xrefStart = offsets[4] + o5.length;

        const pad10 = n => String(n).padStart(10, '0');
        const xref = enc.encode(
          `xref\n0 6\n0000000000 65535 f \n` +
          offsets.map(off => `${pad10(off)} 00000 n \n`).join('') +
          `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
        );

        const pdfBlob = new Blob([...chunks, xref], { type: 'application/pdf' });
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const a = document.createElement('a');
        a.href = pdfUrl;
        a.download = 'ban-ve-ky-thuat-A4.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(pdfUrl), 2500);
        khoiPhucNut();
      };

      img.onerror = function() {
        URL.revokeObjectURL(url);
        alert('Không thể tạo PDF từ bản vẽ này. Bạn hãy thử bấm nút tải ảnh (.PNG) bên cạnh!');
        khoiPhucNut();
      };

      img.src = url;
    } catch (err) {
      alert('Lỗi xuất PDF: ' + err.message);
      khoiPhucNut();
    }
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
          <li style="margin-bottom: 4px;"><b>Vẽ nhanh chuẩn CAD:</b> Chọn loại công trình mẫu, nhập <i>Rộng B</i>, <i>Dài L</i>, <i>Số tầng</i> ➔ bấm <b>📐 Vẽ Nhanh Theo Mẫu (Chuẩn CAD)</b> để xuất bản vẽ có đầy đủ trục định vị, đường kích thước và khung tên.</li>
          <li><b>AI tự vẽ mọi công trình theo ý muốn:</b> Chọn nút gợi ý nhanh (Cầu BTCT, Nhà xưởng, Thủy lợi...) hoặc tự gõ yêu cầu vào ô mô tả ➔ bấm <b>✨ AI Vẽ Công Trình Theo Mô Tả</b>.</li>
        </ul>
      `;
      nutDaHieu.parentNode.insertBefore(mucMoi, nutDaHieu);
    }
  }, 800);
     // 7. TỰ ĐỘNG CẬP NHẬT TUYÊN BỐ MIỄN TRỪ TRÁCH NHIỆM (TÌM CHÍNH XÁC NÚT VĂN BẢN)
  function capNhatMienTru() {
    const vanBanMoi = 'Tuyên bố miễn trừ trách nhiệm & Bản quyền: Ứng dụng sử dụng mã nguồn mở chuẩn MIT. Dữ liệu bài viết và hình vẽ được xử lý, lưu trực tiếp trên thiết bị của người dùng (IndexedDB), không thu thập hay lưu trữ trên máy chủ. Các bản vẽ kỹ thuật được tạo tự động chỉ mang tính chất minh họa ý tưởng và tham khảo học tập, không thay thế hồ sơ thiết kế thi công thực tế. Người dùng tự chịu trách nhiệm về tính trung thực học thuật, trích dẫn nguồn hợp lệ và việc thẩm định kỹ thuật trước khi áp dụng.';
    
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes('Tuyên bố miễn trừ trách nhiệm')) {
        const theCha = node.parentElement && node.parentElement.tagName.match(/^(B|STRONG|SPAN)$/i) 
          ? node.parentElement.parentElement 
          : node.parentElement;
        if (theCha) {
          theCha.innerHTML = '<b>Tuyên bố miễn trừ trách nhiệm & Bản quyền:</b> ' + vanBanMoi.replace('Tuyên bố miễn trừ trách nhiệm & Bản quyền: ', '');
          return true;
        }
      }
    }
    return false;
  }

  capNhatMienTru();
  setTimeout(capNhatMienTru, 1500);


  veHoSoKyThuat();
})();
