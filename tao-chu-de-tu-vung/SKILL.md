---
name: tao-chu-de-tu-vung
description: Tạo bài học danh từ tiếng Trung theo hình ảnh với tên chủ đề bằng tiếng Việt, chữ Hán và pinyin, cùng số lượng và lượng từ. Dùng khi người dùng đưa một chủ đề hoặc yêu cầu tạo bộ data.json và ảnh SVG trong datas/ của dự án này.
---

# Tạo chủ đề từ vựng tiếng Trung

Lấy thư mục chứa `index.html` và `app.js` làm thư mục gốc. Xem `datas/room/data.json` và `datas/room/images/` để nắm cấu trúc một bộ bài đang dùng được.

## Tạo bộ bài

1. Dùng chủ đề người dùng đưa để chọn các danh từ tiếng Trung thường gặp, có thể nhận ra qua hình. Ghi chữ Hán giản thể, pinyin có dấu thanh và nghĩa tiếng Việt phù hợp với vật được vẽ. Chọn số lượng vừa với cảnh nếu người dùng giao quyền quyết định.
2. Tạo `datas/<chu-de>/` với đúng hai thành phần là `data.json` và `images/`. Khi người dùng chỉ cung cấp tên chủ đề tiếng Việt, dùng tên thư mục chữ thường không dấu, ngăn bằng gạch ngang, ví dụ `Nhà bếp` thành `nha-bep`. Nếu tên đã có và người dùng yêu cầu tạo bộ mới, dùng một tên chưa có và báo rõ tên đó.
3. Vẽ nền và từng mục thành các tệp SVG riêng trong `images/`. Bố trí các hình ngay ngắn, đủ lớn để nhận ra và bấm dễ dàng. Dùng hình đơn giản, ít chi tiết, với dáng và màu giúp phân biệt các vật. Xác định số lượng theo hình đã vẽ. Dùng `一` cho một vật hoặc một đơn vị tự nhiên như một đôi dép hay một ly trà sữa. Với nhiều vật rời có thể đếm được, dùng số đúng với hình, ví dụ `三朵花` cho ba bông hoa.
4. Ghi `data.json` dưới dạng JSON hợp lệ, mã hóa UTF-8, theo cấu trúc bên dưới.

`datas/index.json` là danh mục các bài học mà trang web hiển thị trong menu chọn bài (chạy được cả local lẫn GitHub Pages). Khi tạo thêm chủ đề mới trong `datas/<chu-de>/`, bổ sung một mục tương ứng (`slug`, `title`, `titleHanzi`, `titlePinyin`, `count`, `preview`, `path`) vào `datas/index.json` để bài học xuất hiện ngay trên trang. Thư mục `data/` vẫn được giữ làm nguồn dự phòng.

## Cấu trúc dữ liệu

- Cấp cảnh gồm `title` tiếng Việt, `titleHanzi` là tên địa điểm bằng chữ Hán giản thể, `titlePinyin` là pinyin có dấu thanh của tên tiếng Trung, `width`, `height`, `background` là tên tệp SVG nền, `initialItem` là ID của thẻ hiển thị lúc mở và `items` là danh sách đồ vật. Ví dụ, dùng `Công viên`, `公园` và `gōngyuán` cho ba trường tên chủ đề.
- Mỗi mục có `id` duy nhất, `image` là tên tệp SVG, `hanzi`, `pinyin`, `meaning`, cùng `x`, `y`, `width`, `height`. Tọa độ `x`, `y` tính từ góc trên trái của cảnh. Giá trị `background` và `image` chỉ chứa tên tệp vì trang tự tra trong `images/`.
- Giữ `hanzi`, `pinyin` và `meaning` cho danh từ gốc. Mỗi mục có thêm `quantity` và `classifier`, mỗi trường chứa `hanzi` và `pinyin`, cùng `phraseMeaning` là nghĩa tiếng Việt của cả cụm. Trang ghép theo thứ tự số lượng, lượng từ, danh từ. Chọn lượng từ tự nhiên cho vật hoặc đơn vị nhìn thấy trong hình.
- Ghi pinyin của `一` theo cách đọc trong cụm. Dùng `yí` trước lượng từ thanh 4, như `yí shàn` cho `一扇`, và `yì` trước thanh 1, 2 hoặc 3, như `yì bēi` cho `一杯`. Giữ thanh từ điển cho lượng từ và danh từ. [Quy tắc biến điệu của 一](https://corpus.eduhk.hk/mandarin_pronunciation/?page_id=1286)
- Đặt `viewBox` của nền thành `0 0 <width> <height>` theo kích thước cảnh. Với mỗi đồ vật, dùng kích thước của chính mục đó cho `viewBox`.
- Thêm `hitArea` cho từng mục. Giá trị là chuỗi đường dẫn SVG (`d`) theo `viewBox` của đồ vật, phủ phần hình nhìn thấy để người học bấm trực tiếp lên vật. Giữ các khoảng trong suốt như phần giữa hai chân ghế nằm ngoài vùng bấm. Khi hai hình chồng lên nhau, đặt vật phía trước sau vật phía sau trong `items`.

## Kiểm tra trước khi bàn giao

- Đọc lại JSON, xác nhận tên tiếng Việt, tên chữ Hán và pinyin tương ứng đều có, ID duy nhất và `initialItem` trỏ đến một mục có thật. Kiểm tra từng cụm đủ số lượng, lượng từ, danh từ, pinyin và nghĩa tiếng Việt. Đối chiếu số lượng hoặc đơn vị với hình SVG.
- Kiểm tra các tệp SVG được nhắc đến đều có trong `images/`, kích thước `viewBox` khớp dữ liệu, đồ vật nằm trong khung và đường `hitArea` bám theo hình.
- Cập nhật `datas/index.json` thêm mục của chủ đề mới, rồi báo đường dẫn thư mục chủ đề và số danh từ đã tạo.
