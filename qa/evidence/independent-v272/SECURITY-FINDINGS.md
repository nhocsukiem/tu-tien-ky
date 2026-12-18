# Phát hiện bảo mật

Không có lỗ hổng bảo mật ứng dụng được xác nhận.

| ID | Tiêu đề | Phân loại | OWASP / CWE | Mức | Tin cậy | Bằng chứng |
|---|---|---|---|---|---|---|
| SEC-001 | Hộp đồng ý Analytics không có lựa chọn từ chối (= QA-046) | Privacy violation | A04:2021 Insecure Design (thiết kế đồng ý) / CWE-359 | High (privacy), CVSS không áp dụng | Cao | screenshots/QA-046-*, network/PRIV-001 |
| SEC-002 | Bế quan đứng ghi localStorage ~11 lần/giây (= QA-047) | Save integrity / resilience (không hỏng dữ liệu) | CWE-400 (tiêu thụ tài nguyên, chỉ cục bộ) | Low (bảo mật) | Cao | logs/QA-047-stall-measurements.json |
| SEC-003 | `Access-Control-Allow-Origin` cố định sang origin khác trên HTML tĩnh | Hardening recommendation | A05:2021 | Info | Cao | security/SEC-004-cors.txt |
| SEC-004 | `style-src 'unsafe-inline'` trong CSP | Hardening recommendation | A05:2021 | Info | Cao | security/SEC-001-response-headers.txt |
| SEC-005 | Save chỉnh sửa được chấp nhận khi nhập | Expected client-side limitation | — | N/A | Cao | save-fixtures/FIX-09-edited-resources.json |
| SEC-006 | Nhánh render nhật ký từ save chứa HTML chưa được chứng minh | Unverified hypothesis | A03:2021 | — | Thấp | FIX-06 bị từ chối vì tên dài |

Chi tiết SEC-001: tái hiện — mở trang ở hồ sơ mới; chỉ có "Đồng ý và tiếp tục"; Esc/bấm ra ngoài không đóng. Kết quả thực: phải đồng ý mới chơi. Kỳ vọng: có từ chối ngang hàng. Tỉ lệ 1/1. Tác động: dữ liệu thiết bị gửi Google trước khi người chơi có thể từ chối. Giảm thiểu: thêm nút từ chối, không tải gtag khi từ chối.
