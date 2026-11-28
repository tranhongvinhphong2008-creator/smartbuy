import Link from "next/link";
import type { Metadata } from "next";
import PrintButton from "./print-button";

export const metadata: Metadata = {
  title: "Hướng dẫn sử dụng - SmartBuy AI",
  description: "Hướng dẫn mua sắm, đặt hàng và in hướng dẫn SmartBuy AI.",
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
    q: "Tại sao nút đặt hàng bị xám, không bấm được?",
    a: "Có thể giỏ hàng đang trống, tổng thanh toán vượt ngân sách, hoặc Supabase chưa được cấu hình/kết nối. Hãy thêm sản phẩm, điều chỉnh ngân sách hoặc hoàn tất cấu hình database.",
  },
  {
    q: "Mã voucher báo không hợp lệ?",
    a: "Kiểm tra bạn gõ đúng mã trong bảng voucher ở trên. Mã hợp lệ nhưng chưa đủ đơn tối thiểu sẽ chưa được giảm. Hãy thêm sản phẩm cho đủ mức.",
  },
  {
    q: "Tôi quên mật khẩu thì sao?",
    a: "Hiện giao diện chưa có chức năng đặt lại mật khẩu. Hãy liên hệ quản trị viên Supabase để hỗ trợ tài khoản.",
  },
  {
    q: "Đăng nhập trên máy khác có thấy tài khoản của tôi không?",
    a: "Có thể đăng nhập bằng cùng email và mật khẩu trên thiết bị khác khi Supabase đã được cấu hình. Phiên đăng nhập được lưu riêng trên từng thiết bị.",
  },
  {
    q: "Đơn hàng có được giao thật không?",
    a: "Đơn hàng được lưu trong database khi Supabase đã kết nối, nhưng website chưa tích hợp cửa hàng hoặc đơn vị vận chuyển để giao hàng thực tế.",
  },
  {
    q: "Trợ lý SmartBuy AI có trả lời mọi câu hỏi không?",
    a: "Trợ lý có thể tư vấn sản phẩm, giá, tồn kho và voucher. Cần cấu hình OPENAI_API_KEY ở phía máy chủ; trợ lý không tự thêm hàng vào giỏ hoặc đặt đơn.",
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
          <h1>Hướng dẫn sử dụng SmartBuy AI</h1>
          <p>
            SmartBuy giúp bạn mua sắm đúng ngân sách: bạn nói mình có bao nhiêu tiền, web
            lọc ra những sản phẩm vừa túi tiền. Làm theo các bước dưới đây để đặt đơn đầu tiên.
          </p>
          <nav className="gd-toc" aria-label="Mục lục">
            <a href="#ngan-sach">Ngân sách</a>
            <a href="#chon-hang">Chọn hàng</a>
            <a href="#voucher">Voucher</a>
            <a href="#phi-ship">Phí ship</a>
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
            Ở đầu trang, nhập số tiền bạn muốn chi hôm nay rồi bấm <strong>Gợi ý sản phẩm</strong>.
            Bạn cũng có thể bấm nhanh các mức có sẵn: 50.000 ₫, 100.000 ₫, 200.000 ₫, 500.000 ₫
            hoặc 1.000.000 ₫.
          </p>
          <ul>
            <li>Ngân sách tối thiểu là 8.000 ₫ (bằng giá sản phẩm rẻ nhất trong kho).</li>
            <li>
              Web tính cả phí ship và voucher, nên sản phẩm được gợi ý là những món bạn thật sự mua
              được trong ngân sách.
            </li>
            <li>
              Không muốn đặt ngân sách? Cứ bỏ qua, bạn vẫn xem được toàn bộ sản phẩm trong kho.
            </li>
          </ul>
          <p className="gd-tip">
            Muốn xem lại tất cả sản phẩm sau khi đã lọc? Bấm xóa ngân sách ở mục này.
          </p>
        </section>

        <section className="gd-section" id="chon-hang">
          <h2>
            <span className="gd-num">2</span>Chọn sản phẩm vào giỏ
          </h2>
          <ol>
            <li>
              Lọc theo nhóm: Thịt cá, Rau củ, Đồ khô, Đồ uống, Bánh kẹo, Gia vị, Đồ ăn nhanh.
            </li>
            <li>Bấm vào sản phẩm bạn thích để thêm vào giỏ hàng.</li>
            <li>
              Trong giỏ hàng, dùng nút <strong>+</strong> và <strong>–</strong> để đổi số lượng, hoặc
              xóa từng món. Nút <strong>Xóa tất cả</strong> sẽ làm trống giỏ.
            </li>
          </ol>
          <p className="gd-tip">
            Số lượng mỗi món không thể vượt quá hàng còn trong kho. Khi bạn thêm hàng, những sản
            phẩm làm tổng tiền vượt ngân sách sẽ tự ẩn đi, web có ghi rõ đã ẩn bao nhiêu món.
          </p>
        </section>

        <section className="gd-section" id="voucher">
          <h2>
            <span className="gd-num">3</span>Dùng voucher
          </h2>
          <p>
            Nhập mã vào ô voucher trong giỏ hàng rồi bấm áp dụng, hoặc chọn một mã trong danh sách
            gợi ý. Web cũng có nút chọn nhanh voucher giảm nhiều nhất cho giỏ hàng hiện tại.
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
            Mỗi đơn dùng được một mã. Voucher chỉ giảm trên tiền hàng, không giảm phí ship.
          </p>
        </section>

        <section className="gd-section" id="phi-ship">
          <h2>
            <span className="gd-num">4</span>Phí ship
          </h2>
          <ul>
            <li>Đơn dưới 300.000 ₫: phí ship 20.000 ₫.</li>
            <li>Đơn từ 300.000 ₫ (tính trên tiền hàng): miễn phí ship.</li>
          </ul>
        </section>

        <section className="gd-section" id="tai-khoan">
          <h2>
            <span className="gd-num">5</span>Đăng ký và đăng nhập
          </h2>
          <p>
            Hãy tạo tài khoản trước khi vào bước mua sắm. Sau khi đăng ký và xác nhận email (nếu
            được yêu cầu), SmartBuy sẽ chuyển bạn tới cửa hàng.
          </p>
          <ol>
            <li>
              Bấm <strong>Tạo tài khoản</strong>, điền họ tên, số điện thoại, email và mật khẩu (từ
              6 ký tự).
            </li>
            <li>
              Lần sau, bấm <strong>Đăng nhập</strong> bằng email và mật khẩu đã tạo.
            </li>
            <li>
              Bấm <strong>Đăng xuất</strong> khi dùng chung máy với người khác.
            </li>
          </ol>
          <p className="gd-warn">
            Tài khoản được quản lý bởi Supabase Auth khi database đã cấu hình. Không chia sẻ mật
            khẩu; chỉ dùng URL và khóa publishable/anon công khai theo hướng dẫn cài đặt.
          </p>
        </section>

        <section className="gd-section" id="dat-hang">
          <h2>
            <span className="gd-num">6</span>Điền thông tin giao hàng và đặt hàng
          </h2>
          <ol>
            <li>
              Kiểm tra giỏ hàng, voucher và tổng thanh toán, rồi bấm <strong>Đặt hàng</strong>.
            </li>
            <li>
              Điền thông tin nhận hàng: họ tên, số điện thoại, tỉnh/thành phố, phường/xã, số nhà và
              tên đường. Quận/huyện chỉ cần điền nếu địa chỉ của bạn có. Có thể thêm ghi chú cho
              shipper.
            </li>
            <li>
              Tick vào <strong>Lưu địa chỉ cho lần mua sau</strong> nếu muốn lần sau không phải nhập
              lại.
            </li>
            <li>
              Xem lại tổng tiền, rồi bấm <strong>Xác nhận đặt hàng</strong>. Thanh toán khi nhận hàng.
            </li>
          </ol>
          <p>
            Đặt xong, web hiện thông báo thành công cùng mã đơn, tổng tiền và địa chỉ giao hàng.
          </p>
          <p className="gd-tip">
            Số điện thoại cần đúng dạng Việt Nam, ví dụ 0901234567 hoặc +84901234567. Ô nào nhập
            thiếu sẽ có dòng nhắc màu đỏ ngay bên dưới.
          </p>
          <p className="gd-warn">
            Đơn hàng chỉ được tạo khi Supabase đã cấu hình. SmartBuy hiện chưa kết nối cổng thanh
            toán hoặc dịch vụ giao hàng.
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
