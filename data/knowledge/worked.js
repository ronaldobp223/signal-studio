const math=String.raw
export const worked = [
 {
  id:'overlap-proof',lesson:'convolution',title:'Tự luận tích chập hai hộp lệch',source:null,ref:'Bài tự biên soạn',
  prompt:math`Cho $x(t)=2$ trên $[1,3]$, $h(t)=-1$ trên $[0,3]$ và cả hai bằng 0 bên ngoài. Tìm công thức từng khoảng cho $y=x*h$.`,
  checks:['Chọn đúng biến tích phân','Xác định đủ bốn mốc gãy','Biên độ âm và đúng vùng giao'],
  lines:[
   math`Vùng giao theo $\tau$ là $[1,3]\cap[t-3,t]$. Tích trên vùng giao bằng $-2$.`,
   math`Hỗ trợ đầu ra là $[1,6]$. Với $1<t<3$, độ dài giao $t-1$. Với $3\le t\le4$, độ dài 2. Với $4<t<6$, độ dài $6-t$.`,
   math`Nhân lần lượt với $-2$, kết quả là $-2(t-1),-4,-2(6-t)$ trên các khoảng đó và 0 ở ngoài. Tại hai biên hỗ trợ, tích phân bằng 0.`
  ],
 },
 {
  id:'alias-proof',lesson:'sampling',title:'Hai cos khác nhau và cùng dãy mẫu',source:null,ref:'Bài tự biên soạn',
  prompt:math`Tìm hai tần số dương khác 300 Hz cho cùng dãy mẫu cos pha 0 ở $f_s=1000$ Hz. Giải thích ảnh hưởng nếu tăng tốc độ lấy mẫu lên 3000 Hz.`,
  checks:['So sánh pha theo modulo 2π','Tìm hai tần số hợp lệ','Kiểm điều kiện Nyquist theo từng tần số'],
  lines:[
   math`Tại mẫu $n$, các tần số $300+1000$ Hz và $1000-300$ Hz lần lượt cho pha $2\pi n+0.6\pi n$ và $2\pi n-0.6\pi n$. Cos chẵn và tuần hoàn nên đều cho cùng mẫu.`,
   math`Ở 3000 Hz, các tần số 300, 700 và 1300 Hz đều thuộc khoảng dương dưới 1500 Hz. Các tần số chuẩn hóa khác nhau và không gập thành nhau.`
  ],
 },
]
