import Link from "next/link";
import type { Metadata } from "next";
import PrintButton from "./print-button";

export const metadata: Metadata = {
  title: "Hướng dẫn sử dụng - SmartBuy AI",
  description: "Cách chọn sản phẩm, dùng voucher và đặt hàng với SmartBuy AI.",
};

const vouchers = [
  { code: "GIAM5", desc: "Giảm 5% tiền hàng, tối đa 15.000 ₫", min: "50.000 ₫" },
  { code: "GIAM10", desc: "Giảm 10% tiền hàng, tối đa 50.000 ₫", min: "100.000 ₫" },
  { code: "GIAM15", desc: "Giảm 15% tiền hàng, tối đa 100.000 ₫", min: "300.000 ₫" },
  { code: "GIAM10K", desc: "Giảm thẳng 10.000 ₫", min: "50.000 ₫" },
  { code: "GIAM30K", desc: "Giảm thẳng 30.000 ₫", min: "200.000 ₫" },
  { code: "GIAM80K", desc: "Giảm thẳng 80.000 ₫", min: "500.000 ₫" },
];

const faqs = [
  {
    q: "Vì sao chưa đặt được hàng?",
    a: "Kiểm tra giỏ hàng, ngân sách và kết nối Supabase.",
  },
  {
    q: "Voucher chưa được áp dụng?",
    a: "Kiểm tra mã và giá trị đơn tối thiểu. Mỗi đơn chỉ dùng một voucher.",
  },
  {
    q: "Tôi chưa nhận được mã xác nhận email?",
    a: "Kiểm tra thư mục Spam/Thư rác, rồi chọn Gửi lại mã trên website. Nếu vẫn chưa nhận được, hãy liên hệ quản trị viên để kiểm tra cấu hình email.",
  },
  {
    q: "SmartBuy có giao hàng và thanh toán online không?",
    a: "Chưa. Website chưa tích hợp đơn vị vận chuyển hoặc cổng thanh toán; hiện đơn hàng thanh toán khi nhận hàng.",
  },
];

export default function GuidePage() {
  return (
    <div className="gd-page">
      <style>{`
        @page { size: A4; margin: 12mm; }

        * { box-sizing: border-box; }

        .gd-page {
          min-height: 100vh;
          background: #f7f4f8;
          color: #292333;
          font-family: var(--font-sb), "Be Vietnam Pro", "Segoe UI", Arial, sans-serif;
          line-height: 1.6;
          padding-bottom: 40px;
        }

        .gd-header {
          background: linear-gradient(110deg,#a50080,#e6008d,#fa399d);
          color: white;
          padding: 17px 6%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px 16px;
          box-shadow: 0 4px 15px #d9008930;
        }

        .gd-logo { font-size: 26px; font-weight: 900; letter-spacing: -1px; }
        .gd-logo span { color: #ffe4f4; }

        .gd-back {
          background: white;
          color: #c4007a;
          text-decoration: none;
          font-weight: 800;
          font-size: 13px;
          padding: 9px 16px;
          border-radius: 11px;
        }

        .gd-back:hover { background: #ffe4f4; }

        .gd-toolbar {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .gd-print-btn {
          border: 0;
          background: #ffffff25;
          color: white;
          font: inherit;
          font-size: 13px;
          font-weight: 800;
          padding: 9px 16px;
          border-radius: 11px;
          cursor: pointer;
        }

        .gd-print-btn:hover { background: #ffffff40; }

        .gd-wrap {
          max-width: 860px;
          margin: 0 auto;
          padding: 0 18px;
        }

        .gd-hero { padding: 34px 0 10px; }

        .gd-hero h1 {
          margin: 0 0 10px;
          font-size: 32px;
          line-height: 1.2;
          letter-spacing: -0.5px;
        }

        .gd-hero p {
          margin: 0;
          color: #665f70;
          max-width: 60ch;
        }

        .gd-toc {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 22px 0 6px;
        }

        .gd-toc a {
          background: white;
          border: 1px solid #f0d3e5;
          color: #a50080;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          padding: 7px 13px;
          border-radius: 999px;
        }

        .gd-toc a:hover { background: #fff0f8; border-color: #e6008d; }

        .gd-section {
          background: white;
          border-radius: 20px;
          padding: 26px;
          margin-top: 18px;
          box-shadow: 0 3px 14px #4a00391a;
          scroll-margin-top: 16px;
        }

        .gd-section h2 {
          margin: 0 0 12px;
          font-size: 21px;
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .gd-num {
          background: #e6008d;
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: inline-grid;
          place-items: center;
          font-size: 15px;
          flex-shrink: 0;
        }

        .gd-section p { margin: 0 0 12px; }

        .gd-section ul, .gd-section ol {
          margin: 0 0 12px;
          padding-left: 22px;
        }

        .gd-section li { margin-bottom: 7px; }

        .gd-tip {
          background: #fff4fa;
          border: 1px solid #ffd3ec;
          border-radius: 13px;
          padding: 12px 15px;
          font-size: 14px;
          margin: 14px 0 0;
        }

        .gd-warn {
          background: #fff8e8;
          border: 1px solid #ffe2a8;
          border-radius: 13px;
          padding: 12px 15px;
          font-size: 14px;
          margin: 14px 0 0;
        }

        .gd-table-wrap { overflow-x: auto; margin: 4px 0 6px; }

        .gd-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
          min-width: 440px;
        }

        .gd-table th, .gd-table td {
          text-align: left;
          padding: 10px 12px;
          border-bottom: 1px solid #f2e9ef;
        }

        .gd-table th { color: #7b7284; font-size: 13px; font-weight: 700; }

        .gd-code {
          display: inline-block;
          background: #ffe9f5;
          color: #a50080;
          font-weight: 800;
          padding: 2px 9px;
          border-radius: 8px;
          letter-spacing: 0.3px;
        }

        .gd-faq details {
          border-bottom: 1px solid #f2e9ef;
          padding: 12px 0;
        }

        .gd-faq details:last-child { border-bottom: none; }

        .gd-faq summary {
          cursor: pointer;
          font-weight: 800;
          list-style: none;
          display: flex;
          justify-content: space-between;
          gap: 12px;
        }

        .gd-faq summary::-webkit-details-marker { display: none; }

        .gd-faq summary::after {
          content: "+";
          color: #e6008d;
          font-size: 20px;
          line-height: 1;
        }

        .gd-faq details[open] summary::after { content: "–"; }

        .gd-faq details p { margin: 9px 0 0; color: #5a5364; }

        .gd-cta {
          text-align: center;
          margin-top: 26px;
        }

        .gd-cta a {
          display: inline-block;
          background: linear-gradient(100deg,#b00083,#e6008d,#fa399d);
          color: white;
          text-decoration: none;
          font-weight: 900;
          padding: 14px 30px;
          border-radius: 13px;
        }

        @media(max-width:600px) {
          .gd-hero h1 { font-size: 25px; }
          .gd-section { padding: 20px 16px; }
          .gd-header { padding: 14px; }
          .gd-logo { font-size: 22px; }
        }

        @media print {
          .gd-page {
            min-height: 0;
            padding: 0;
            background: white;
          }

          .gd-header {
            padding: 0 0 12px;
            box-shadow: none;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .gd-toolbar, .gd-toc, .gd-cta { display: none !important; }
          .gd-wrap { max-width: none; padding: 0; }
          .gd-hero { padding: 10px 0; }

          .gd-section {
            margin-top: 10px;
            padding: 16px;
            box-shadow: none;
            border: 1px solid #eee;
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .gd-faq details { break-inside: avoid; }
        }
      `}</style>

      <header className="gd-header">
        <div className="gd-logo">
          💗 SmartBuy<span> AI</span>
        </div>
        <div className="gd-toolbar">
          <PrintButton />
          <Link href="/dang-ky" className="gd-back">
            Tiếp tục đăng ký →
          </Link>
        </div>
      </header>

      <main className="gd-wrap">
        <div className="gd-hero">
          <h1>Mua sắm với SmartBuy AI</h1>
          <p>
            Chọn ngân sách, thêm sản phẩm vào giỏ, rồi xác nhận thông tin giao hàng.
          </p>
          <nav className="gd-toc" aria-label="Mục lục">
            <a href="#ngan-sach">Ngân sách</a>
            <a href="#chon-hang">Chọn hàng</a>
            <a href="#voucher">Voucher & phí ship</a>
            <a href="#tai-khoan">Tài khoản</a>
            <a href="#dat-hang">Đặt hàng</a>
            <a href="#cau-hoi">Câu hỏi thường gặp</a>
          </nav>
        </div>

        <section className="gd-section" id="ngan-sach">
          <h2>
            <span className="gd-num">1</span>Nhập ngân sách
          </h2>
          <p>
            Nhập số tiền bạn muốn chi rồi bấm <strong>Gợi ý sản phẩm</strong>, hoặc chọn một
            mức ngân sách có sẵn.
          </p>
          <p className="gd-tip">Để trống ngân sách nếu bạn muốn xem tất cả sản phẩm.</p>
        </section>

        <section className="gd-section" id="chon-hang">
          <h2>
            <span className="gd-num">2</span>Chọn sản phẩm vào giỏ
          </h2>
          <ol>
            <li>Lọc theo nhóm hàng, rồi chọn sản phẩm để thêm vào giỏ.</li>
            <li>Dùng nút <strong>+</strong> và <strong>–</strong> để chỉnh số lượng.</li>
          </ol>
          <p className="gd-tip">Số lượng không vượt quá tồn kho; sản phẩm vượt ngân sách sẽ bị ẩn.</p>
        </section>

        <section className="gd-section" id="voucher">
          <h2>
            <span className="gd-num">3</span>Dùng voucher
          </h2>
          <p>
            Nhập mã trong giỏ hàng hoặc chọn mã gợi ý. Mỗi đơn dùng một mã; voucher giảm tiền hàng,
            không giảm phí ship.
          </p>
          <div className="gd-table-wrap">
            <table className="gd-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Ưu đãi</th>
                  <th>Đơn tối thiểu</th>
                </tr>
              </thead>
              <tbody>
                {vouchers.map((v) => (
                  <tr key={v.code}>
                    <td>
                      <span className="gd-code">{v.code}</span>
                    </td>
                    <td>{v.desc}</td>
                    <td>{v.min}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="gd-tip">
            Phí ship: 20.000 ₫ cho đơn dưới 300.000 ₫; miễn phí từ 300.000 ₫ tiền hàng.
          </p>
        </section>

        <section className="gd-section" id="tai-khoan">
          <h2>
            <span className="gd-num">4</span>Tài khoản
          </h2>
          <ol>
            <li>Chọn tạo tài khoản và điền thông tin đăng ký.</li>
            <li>Mở email, lấy mã xác nhận 6 số rồi nhập mã ngay trên website.</li>
            <li>
              Nếu chưa nhận được mã, kiểm tra Spam/Thư rác hoặc chọn <strong>Gửi lại mã</strong>.
              Xác nhận thành công sẽ đưa bạn tiếp tục mua sắm.
            </li>
          </ol>
          <p className="gd-warn">
            Cần xác nhận email để tạo tài khoản. Nếu không đăng ký hoặc đăng nhập được, hãy liên hệ
            quản trị viên. Không chia sẻ mật khẩu hoặc mã xác nhận.
          </p>
        </section>

        <section className="gd-section" id="dat-hang">
          <h2>
            <span className="gd-num">5</span>Đặt hàng
          </h2>
          <ol>
            <li>
              Kiểm tra giỏ hàng, áp dụng voucher (nếu có), rồi bấm <strong>Đặt hàng</strong>.
            </li>
            <li>
              Điền tên, số điện thoại và địa chỉ nhận hàng; kiểm tra tổng tiền rồi bấm{" "}
              <strong>Xác nhận đặt hàng</strong>.
            </li>
          </ol>
          <p className="gd-warn">
            Thanh toán khi nhận hàng. Đơn được lưu và xác nhận khi Supabase hoạt động; hiện chưa có
            cổng thanh toán hay dịch vụ giao hàng tích hợp.
          </p>
        </section>

        <section className="gd-section gd-faq" id="cau-hoi">
          <h2>Câu hỏi thường gặp</h2>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <div className="gd-cta">
          <Link href="/dang-ky">Tạo tài khoản và bắt đầu mua sắm</Link>
        </div>
      </main>
    </div>
  );
}
