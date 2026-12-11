import { lessons } from '../knowledge/curriculum.js'
import { alias, dft, discreteConv, divideComplex, dtRecurrence, gcd, mod, overlap } from './math.js'

const wrap = (s)=>'$'+s+'$'
const tags = {
  classify:'Đối xứng & phân loại',period:'Tuần hoàn và năng lượng',operations:'Biến đổi trục thời gian',properties:'Tính chất hệ',
  convolution:'Miền giao của tích chập',impulse:'Suy luận từ đáp ứng xung',equations:'Mô hình và truy hồi',series:'Hệ số Fourier',
  transform:'Phổ và đáp ứng tần số',dft:'Phổ DFT',sampling:'Lấy mẫu và alias', 'laplace-roc':'Laplace hai phía',
  'laplace-system':'Hệ liên tục qua Laplace','z-roc':'Z hai phía','z-system':'Hệ rời rạc qua Z'
}
const questions = []
function add(lesson, pattern, kind, prompt, answer, solution, options={}, difficulty='Vận dụng') {
  const id='SS-'+String(questions.length+1).padStart(3,'0')
  const info=lessons.find(l=>l.id===lesson)
  const hint = options.hint || info.recognize
  questions.push({id,lesson,chapter:info.chapter,pattern,kind,prompt,answer,solution,difficulty,hint,commonError:info.mistake,
    method:info.method,minutes:difficulty==='Nâng cao'?4:difficulty==='Vận dụng'?2:1,source:'Signal Studio · bài tự biên soạn',...options})
}
const choice = (l,p,q,values,i,why,level='Lý thuyết',extra={})=>{
  const offset=questions.length%values.length
  add(l,p,'choice',q,mod(i-offset,values.length),why,{options:[...values.slice(offset),...values.slice(0,offset)],...extra},level)
}
const tf = (l,p,q,ok,why)=>choice(l,p,q,['Đúng','Sai'],ok?0:1,why)
const n = (l,p,q,a,w,level='Vận dụng')=>add(l,p,'number',q,a,w,{},level)
const v = (l,p,q,a,w,level='Vận dụng')=>add(l,p,'vector',q,a,w,{},level)
const core = [
 ['classify',[
  ['Mọi dãy rời rạc theo thời gian đều có biên độ lượng tử hóa.',false,'Miền thời gian nguyên và tập biên độ là hai thuộc tính riêng. Ví dụ các số thực được đọc tại từng ngày.'],
  ['Một tín hiệu có thể đồng thời chẵn và lẻ nếu bằng 0 tại mọi điểm.',true,'Hai điều kiện cùng cho $x(t)=-x(t)$, suy ra $x(t)=0$.'],
  ['Tích của một tín hiệu chẵn với một tín hiệu lẻ là tín hiệu lẻ.',true,'Phản xạ giữ dấu thừa số chẵn và đổi dấu thừa số lẻ.'],
  ['Tổng của hai tín hiệu lẻ luôn có giá trị 0 tại gốc.',true,'Mỗi tín hiệu lẻ xác định tại gốc đều thỏa $x(0)=-x(0)$.'],
  ['Số điểm gián đoạn quyết định tín hiệu thuộc CT hay DT.',false,'CT hay DT phụ thuộc miền đối số. Hàm bước CT vẫn có điểm gián đoạn.']]],
 ['period',[
  ['Mọi tín hiệu tuần hoàn liên tục khác 0 đều có năng lượng hữu hạn.',false,'Nếu năng lượng trên một chu kỳ dương, cộng vô hạn các chu kỳ cho năng lượng vô hạn.'],
  ['Hai sin liên tục có tần số góc 1 và căn 2 rad/s có tổng tuần hoàn.',false,'Tần số không có bội chung vì tỉ số vô tỉ.'],
  ['Một tín hiệu hữu hạn năng lượng có công suất trung bình bằng 0.',true,'Năng lượng trong mọi cửa sổ bị chặn bởi E. Mẫu số của trung bình tăng vô hạn.'],
  ['Chu kỳ của tín hiệu hằng khác 0 trong CT có một giá trị dương nhỏ nhất.',false,'Mọi số thực dương đều là chu kỳ, nên không tồn tại số dương nhỏ nhất.'],
  ['Số nguyên dương N chỉ là chu kỳ của dãy mũ phức nếu tích tần số số với N là bội nguyên của 2π.',true,'Đây là điều kiện để thừa số nhân sau dịch N bằng đúng 1.']]],
 ['operations',[
  ['Đồ thị $x(t-3)$ dịch về bên trái 3 đơn vị.',false,'Mốc cũ $t_0$ đạt ở thời điểm mới $t_0+3$, bên phải.'],
  ['Phép đảo thời gian thay đối số bằng đối của nó.',true,'Đầu ra tại t dùng mẫu đầu vào tại −t.'],
  ['Phép co $x(4t)$ làm chiều dài khoảng hỗ trợ chia 4.',true,'Mỗi mốc cũ b được đưa về $b/4$.'],
  ['Dirac liên tục tại 0 có giá trị hữu hạn bằng 1 như xung đơn vị rời rạc.',false,'Dirac CT là phân phối diện tích 1. Xung DT có đúng một mẫu biên độ 1.'],
  ['Dãy $x[2n]$ có thể làm mất những mẫu $x$ ở chỉ số lẻ.',true,'Khi n nguyên, $2n$ luôn chẵn.']]],
 ['properties',[
  ['Hệ không nhớ luôn nhân quả.',true,'Tính đầu ra hiện tại chỉ cần mẫu hiện tại.'],
  ['Hệ nhân quả luôn BIBO.',false,'Hệ $y[n]=nx[n]$ nhân quả nhưng đầu vào hằng 1 cho đầu ra không bị chặn.'],
  ['Hệ tuyến tính luôn cho đầu ra 0 khi đầu vào bằng 0.',true,'Chồng chất với nhân vô hướng 0 suy ra hệ đưa 0 đến 0.'],
  ['Chỉ cần kiểm tra đầu vào 0 cho ra 0 là đủ chứng minh tuyến tính.',false,'Hệ bình phương thỏa điều kiện cần này nhưng vi phạm nhân vô hướng.'],
  ['Nghịch đảo của bộ trễ một mẫu có thể cần mẫu tương lai.',true,'Nếu $y[n]=x[n-1]$, khôi phục bằng $x[n]=y[n+1]$ trên dãy hai phía.']]],
 ['convolution',[
  ['Tích chập của hai tín hiệu được thực hiện bằng nhân từng mẫu cùng chỉ số.',false,'Phép tích chập cộng sản phẩm với các chỉ số bù nhau.'],
  ['Tích chập giao hoán với những tín hiệu mà phép tính tồn tại.',true,'Đổi biến k thành n−k hoặc đổi biến tương đương trong tích phân.'],
  ['Hai dãy hữu hạn, mỗi dãy có đầu và cuối khác 0, cho chiều dài tích chập bằng tổng hai chiều dài trừ 1.',true,'Tại hai đầu tổng chỉ có một tích khác 0.'],
  ['Tích chập với hai bản sao delta cách nhau một mẫu tạo ra tổng hai bản sao dịch của tín hiệu.',true,'Dùng tuyến tính và tính chất tích chập với delta.'],
  ['Tích chập với xung đơn vị làm biên độ của mọi mẫu tăng gấp đôi.',false,'Xung đơn vị là phần tử đơn vị của tích chập.']]],
 ['impulse',[
  ['Nếu $h[n]$ khác 0 tại n âm thì hệ LTI tương ứng không nhân quả.',true,'Nhánh h ở trễ âm kéo mẫu tương lai của đầu vào vào tổng.'],
  ['Đáp ứng xung hữu hạn theo thời gian của một hệ DT có giá trị hữu hạn luôn khả tổng tuyệt đối.',true,'Đó là tổng hữu hạn các trị tuyệt đối hữu hạn.'],
  ['Sự tồn tại của tổng có dấu của $h[n]$ đủ bảo đảm BIBO.',false,'Điều kiện là khả tổng tuyệt đối. Dấu luân phiên có thể che phân kỳ tuyệt đối.'],
  ['Mọi hệ LTI có dạng $h[n]=c\\delta[n]$ đều không nhớ.',true,'Tích chập còn đúng một số hạng $cx[n]$.'],
  ['Một hệ có đáp ứng xung giảm về 0 luôn ổn định BIBO.',false,'Ví dụ dãy dương $u[n]/(n+1)$ trên n không âm có tổng phân kỳ.']]],
 ['equations',[
  ['Thay trễ một mẫu bằng $z^{-1}$ là phép biểu diễn đúng trong miền Z hai phía.',true,'Đổi chỉ số trong tổng Z cho thừa số $z^{-1}$.'],
  ['Trong phương trình $y[n]+ay[n-1]=x[n]$, nhánh hồi tiếp trực tiếp có hệ số +a.',false,'Chuyển hạng trễ sang vế phải cho hệ số −a.'],
  ['Có thể bỏ qua điều kiện đầu khác 0 khi cần tính đầu ra đầy đủ.',false,'Cần cộng đáp ứng không đầu vào, hoặc dùng phương pháp bảo toàn điều kiện đầu.'],
  ['Nghiệm đặc trưng bội r tạo ra các thừa số đa thức nhân nghiệm mũ.',true,'Bậc của các thừa số từ 0 đến r−1.'],
  ['Trong hệ nghỉ ban đầu, $H$ mô tả ánh xạ không trạng thái từ đầu vào tới đầu ra.',true,'Hàm truyền biểu diễn đáp ứng do đầu vào khi trạng thái ban đầu bằng 0.']]],
 ['series',[
  ['Nếu tín hiệu tuần hoàn thực, hệ số Fourier ở hai tần số đối xứng là liên hợp phức.',true,'Liên hợp tích phân đổi dấu mũ và giữ nguyên tín hiệu thực.'],
  ['Hệ số $c_0$ bằng giá trị trung bình trên một chu kỳ.',true,'Mũ phức tại k=0 bằng 1.'],
  ['Độ dịch thời gian giữ biên độ của các hệ số CTFS.',true,'Mỗi hệ số nhân một phasor có môđun 1.'],
  ['Dãy hệ số DTFS của tín hiệu chu kỳ N cũng lặp theo N.',true,'Đổi k thành k+N nhân mũ thêm $e^{j2\\pi n}=1$.'],
  ['CTFS của một sóng cos biên độ A có đúng một vạch với hệ số A.',false,'Cos có hai hài đối xứng, mỗi hệ số A/2 nếu pha bằng 0.']]],
 ['transform',[
  ['DTFT của một dãy có biến tần số liên tục.',true,'DTFT tuần hoàn theo $2\\pi$ nhưng có thể tính ở mọi tần số thực.'],
  ['Phổ biên độ đủ xác định duy nhất một tín hiệu bất kỳ.',false,'Dịch thời gian làm đổi pha mà giữ nguyên biên độ.'],
  ['Trong hệ LTI có đáp ứng tần số, mũ phức giữ tần số sau hệ.',true,'Mũ phức là hàm riêng, chỉ nhân thêm một hệ số phức tại tần số đó.'],
  ['Tích chập miền thời gian thành nhân trong miền Fourier.',true,'Đổi thứ tự tích phân hoặc tổng rồi dùng đổi biến.'],
  ['Trong quy ước tần số góc, CTFT ngược có hệ số 2π trước tích phân.',false,'Hệ số đúng của công thức ngược là $1/(2\\pi)$.']]],
 ['dft',[
  ['Có thể xem DFT N điểm là N mẫu đều của DTFT của dãy hữu hạn.',true,'Thay trực tiếp $\\Omega=2\\pi k/N$ trong tổng DTFT.'],
  ['X[0] của DFT theo quy ước chưa chuẩn hóa bằng trung bình các mẫu.',false,'Mũ bằng 1 nên X[0] là tổng. Chia N mới được trung bình.'],
  ['Nhân hai DFT cùng chiều dài rồi lấy IDFT tạo tích chập vòng.',true,'Chỉ số thời gian được hiểu modulo N.'],
  ['Thêm số 0 vào cuối dữ liệu thực nhất thiết tách được hai tần số gần nhau.',false,'Đệm 0 chỉ làm lưới tần số dày hơn. Thời lượng dữ liệu thực quyết định khả năng tách.'],
  ['DFT của xung tại n=0 có biên độ bằng nhau ở mọi bin.',true,'Mỗi số hạng khác 0 đều lấy mũ với n=0.']]],
 ['sampling',[
  ['Một cos có tần số f và một cos có tần số f+fs có thể có cùng các mẫu đều.',true,'Pha chênh lệch tại mẫu n là $2\\pi n$.'],
  ['Tăng tần số lấy mẫu sẽ làm các bản sao phổ gần nhau hơn.',false,'Khoảng cách giữa chúng chính bằng fs tính theo Hz.'],
  ['Lọc chống chồng phổ hiệu quả phải đặt trước bước lấy mẫu.',true,'Lọc sau khi các phổ đã cộng lên nhau không thể tách mọi nguồn trong trường hợp tổng quát.'],
  ['Ở đúng biên Nyquist, sin pha 0 có thể cho tất cả mẫu bằng 0.',true,'Pha mẫu là $\\pi n$, nên mọi giá trị sin bằng 0.'],
  ['Tần số 0 Hz và tần số fs luôn phân biệt được từ dãy mẫu cos pha 0.',false,'Cả hai cho dãy hằng 1.']]],
 ['laplace-roc',[
  ['ROC của Laplace hai phía có thể chứa cực thực của một phân thức đã rút gọn.',false,'Cực là nơi biến đổi không hữu hạn.'],
  ['Cùng một phân thức Laplace có thể cho nhiều tín hiệu theo ROC.',true,'Ví dụ 1/(s−a) có nhánh phải và nhánh trái với ROC khác nhau.'],
  ['ROC chứa trục ảo bảo đảm có thể đánh giá Fourier trên trục này trong các hệ hữu tỉ thông thường.',true,'Đặt $s=j\\omega$ trong vùng hội tụ.'],
  ['Một ROC bên trái mọi cực biểu thị tín hiệu mũ nhánh phải.',false,'Nhánh phải cần phần thực của s lớn hơn phần thực của cực.'],
  ['Một cặp cực phức liên hợp cùng nằm trên một đường thẳng đứng trong mặt phẳng s.',true,'Chúng có cùng phần thực và phần ảo đối dấu.']]],
 ['laplace-system',[
  ['Với hệ nghỉ ban đầu, đạo hàm CT chuyển thành nhân s trong biểu diễn Laplace.',true,'Trong bài chuyển hàm truyền không có hạng do trạng thái đầu.'],
  ['Một hệ liên tục nhân quả có cực thật dương trong hàm truyền đã rút gọn có thể ổn định BIBO.',false,'ROC nhân quả ở phải cực ngoài cùng nên không chứa trục ảo.'],
  ['Hệ Laplace ổn định có thể phi nhân quả.',true,'Một hệ nhánh trái có cực dương và ROC chứa trục ảo là ví dụ.'],
  ['Cho đầu vào là delta dịch, đầu ra bằng đáp ứng xung dịch tương ứng.',true,'Tích chập với delta dịch áp dụng cho mọi hệ LTI thích hợp.'],
  ['Triệt cực có thể làm ROC của tích rộng hơn giao hai ROC.',true,'Sau khi triệt, ranh giới cực có thể biến mất. Kiểm tín hiệu và hướng hội tụ.']]],
 ['z-roc',[
  ['ROC của Z có thể chứa một góc riêng lẻ ở cùng bán kính nhưng bỏ các góc khác.',false,'Điều kiện hội tụ tuyệt đối phụ thuộc bán kính, không phụ thuộc pha.'],
  ['Đường tròn đơn vị nằm trong ROC của hệ hữu tỉ DT ổn định.',true,'Đó là điều kiện có DTFT của đáp ứng xung theo hội tụ tuyệt đối.'],
  ['Cực tại −0.6 sinh vòng ranh giới ROC bán kính 0.6.',true,'Ranh giới dùng môđun, không dùng dấu đại số.'],
  ['Mũ trái $-a^n u[-n-1]$ có ROC $|z|>|a|$.',false,'Đặt m=−n thì tỉ số có môđun $|z/a|$, cần nhỏ hơn 1.'],
  ['Các cực có cùng môđun không tạo một vành có bề rộng giữa chúng.',true,'Hai vòng ranh giới trùng bán kính.']]],
 ['z-system',[
  ['Một hệ DT nhân quả hữu tỉ có cực đã rút gọn ngoài đường tròn đơn vị sẽ không BIBO.',true,'ROC bên ngoài cực ngoài cùng không thể chứa đường tròn đơn vị.'],
  ['Có thể suy ra hệ số hồi tiếp từ mẫu của $H(z)$ sau khi chuẩn hóa.',true,'Nhân chéo với Y và X rồi đổi $z^{-k}$ thành trễ k mẫu.'],
  ['FIR thường có số hạng hồi tiếp trong dạng hàm truyền đã rút gọn theo $z^{-1}$.',false,'FIR nhân quả hữu hạn là đa thức hữu hạn theo $z^{-1}$, sau khi đã rút gọn.'],
  ['Tần số số 0 tương ứng với điểm z=1 trên đường tròn đơn vị.',true,'Thế $\\Omega=0$ vào $e^{j\\Omega}$.'],
  ['Đáp ứng với $u[n]$ của một hệ nghỉ ban đầu luôn bằng đúng đáp ứng với dãy hằng 1 trên toàn trục.',false,'Tại n gần 0, bước đơn vị gây quá độ. Dãy hằng trên toàn trục đã kích hệ trước gốc.']]],
]
for(const [l,rows] of core) rows.forEach(([q,a,w])=>tf(l,tags[l],q,a,w))

// Each parameterized family targets a separate operation. Five cases explore signs,
// support, boundaries, or the inverse of the operation, depending on the family.
const grid = [
 {a:2,b:3,k:0,m:1,p:1,sign:1}, {a:3,b:1,k:1,m:2,p:2,sign:-1}, {a:4,b:2,k:2,m:1,p:3,sign:1},
 {a:2,b:5,k:3,m:3,p:4,sign:-1}, {a:5,b:4,k:4,m:2,p:2,sign:-1}
]
for(const {a,b,k,m,p,sign} of grid) {
 const r=sign/a
 const s=sign*b
 const z=1/(a+1)
 const u=[1,a,-b], h=[b,sign], N=a+b
 n('classify','Phần chẵn tại một mốc',texSignal('x(t)',a,b,s)+' Tính phần chẵn tại '+wrap('t='+p)+'.',a+b*p*p,'Hai hạng bậc chẵn giữ dấu sau khi lật, hạng bậc lẻ triệt tiêu. Kết quả là '+wrap(a+'+'+b+'('+p+')^2='+String(a+b*p*p))+'.','Cơ bản')
 n('classify','Phần lẻ tại một mốc',texSignal('x(t)',a,b,s)+' Tính phần lẻ tại '+wrap('t='+(-p))+'.',-s*p,'Dùng nửa hiệu. Chỉ hạng '+wrap(s+'t')+' còn lại, tại '+wrap('t='+(-p))+' cho '+(-s*p)+'.','Cơ bản')
 choice('classify','Miền và biên độ','Cảm biến ghi '+wrap('x[n]='+sign+'\\sqrt{n+'+a+'},\\ n\\ge0')+'. Xét miền chỉ số và tập giá trị của mô hình.', ['DT, biên độ không bị quy định bởi bộ lượng tử','CT, biên độ lượng tử','DT, luôn nhị phân','CT, luôn nguyên'],0,'Chỉ số nguyên làm dãy rời rạc. Công thức không chỉ ra thao tác lượng tử.','Cơ bản')
 n('period','Chu kỳ mũ phức DT','Tìm chu kỳ nguyên dương nhỏ nhất của '+wrap('e^{j2\\pi n\\cdot '+a+'/'+N+'}')+'.',N/gcd(a,N),'Giải '+wrap(a+'P='+N+'\\ell')+'. Rút gọn tỉ số bằng ước chung lớn nhất.','Cơ bản')
 n('period','Công suất cos CT','Tính công suất trung bình của '+wrap('x(t)='+a+'\\cos('+b+'t+'+k+')')+'.',a*a/2,'Trung bình '+wrap('\\cos^2')+' trong một chu kỳ bằng 1/2. Bình phương biên độ trước khi chia.','Cơ bản')
 n('period','Năng lượng của mũ DT','Tính năng lượng của '+wrap('x[n]='+b+'('+r+')^n u[n]')+'.',b*b/(1-r*r),'Bình phương lấy tỉ số '+wrap('r^2='+r*r)+', không phụ thuộc dấu của r. Tổng hình học nhân '+b*b+'.')
 n('period','Năng lượng xung CT','Tính năng lượng tín hiệu biên độ '+a+' trên '+wrap('['+s+','+(s+b)+')')+' và 0 ở ngoài.',a*a*b,'Tích phân giá trị '+wrap('|x|^2='+a*a)+' qua khoảng dài '+b+'.','Cơ bản')
 n('period','Chu kỳ tổng hài','Tìm chu kỳ theo giây của '+wrap('\\sin(2\\pi '+a+'t)+\\cos(2\\pi '+N+'t)')+'.',1/gcd(a,N),'Hai tần số theo Hz là '+a+' và '+N+'. Tần số cơ bản là UCLN '+gcd(a,N)+' Hz.')
 n('operations','Ánh xạ mốc','Một đỉnh của '+wrap('x(t)')+' ở '+wrap('t='+p)+'. Đỉnh tương ứng của '+wrap('x(('+s+')t+'+m+')')+' ở đâu?',(p-m)/s,'Đặt đối số mới bằng mốc cũ rồi giải '+wrap('('+s+')t+'+m+'='+p)+'.','Cơ bản')
 v('operations','Hỗ trợ sau biến đổi','Cho hỗ trợ đóng '+wrap('['+k+','+(k+a)+']')+'. Nhập hai đầu mới tăng dần của '+wrap('x(('+s+')t+'+m+')')+'.',[(k-m)/s,(k+a-m)/s].sort((x,y)=>x-y),'Giải hai phương trình mốc '+k+' và '+(k+a)+'. Sắp thứ tự tăng dần sau khi biến đổi.')
 n('operations','Delta dưới tích phân','Tính '+wrap('\\int_{-2}^{6}(t^2+'+m+')\\delta('+a+'t-'+a*p+')\\,dt')+'.',(p*p+m)/a,'Dùng '+wrap('\\delta('+a+'t-'+a*p+')=\\delta(t-'+p+')/'+a)+', rồi chọn giá trị tại '+p+'.')
 n('operations','Giải ngược độ dịch','Đỉnh của '+wrap('x(t)')+' tại '+wrap('t='+k)+'. Đỉnh của '+wrap('x('+a+'(t-t_0))')+' tại '+wrap('t='+p)+'. Tìm '+wrap('t_0')+'.',p-k/a,'Tại đỉnh mới '+wrap(a+'('+p+'-t_0)='+k)+'. Chuyển vế để được '+wrap('t_0='+p+'-'+k+'/'+a)+'.')
 n('properties','Phản ví dụ nhân đồng nhất','Cho '+wrap('T\\{x\\}[n]=(x[n-'+m+'])^2')+'. Khi đổi đầu vào thành '+a+' lần, đầu ra khác 0 gấp mấy lần?',a*a,'Bình phương hệ số nhân đầu vào. Nếu tuyến tính, tỉ số phải bằng '+a+'.','Cơ bản')
 choice('properties','Tương lai hay quá khứ','Nhân quả của '+wrap('y[n]='+a+'x[n+('+s+')]')+'?', ['Nhân quả','Phi nhân quả'],s<=0?0:1,'Chỉ số đầu vào so với n chênh '+s+'. Dấu dương là mẫu tương lai.','Cơ bản')
 n('properties','Chặn BIBO bằng tam giác','Nếu '+wrap('|x[n]|\\le'+p)+', tìm chặn đều nhỏ nhất áp dụng cho mọi x của '+wrap('y[n]='+a+'x[n]+('+s+')x[n-'+m+']')+'.',(a+Math.abs(s))*p,'Áp dụng bất đẳng thức tam giác. Chọn hai mẫu có dấu làm hai số hạng cùng hướng để đạt chặn.')
 choice('properties','Phép thử dịch','Hệ '+wrap('y[n]=(n+'+(p+a)+')x[n-'+m+']')+' có tính chất nào?', ['Tuyến tính và biến thiên','Phi tuyến và bất biến','Phi tuyến và biến thiên','Tuyến tính và bất biến'],0,'Chồng chất đúng vì hệ số được ấn định. Dịch đầu vào giữ hệ số n+'+(p+a)+', còn dịch đầu ra cũng dịch hệ số.','Cơ bản')
 n('properties','Khôi phục đầu vào','Cho '+wrap('y[n]='+s+'x[n-'+m+']')+'. Nếu '+wrap('y['+(p+m)+']='+a*s)+', tính '+wrap('x['+p+']')+'.',a,'Để đối số bằng '+p+', đọc đầu ra tại '+(p+m)+' rồi chia cho '+s+'.')
 n('convolution','Tính một mẫu DT','Hai xung DT đơn vị có độ dài '+a+' và '+b+', đều bắt đầu ở 0. Tính '+wrap('y['+k+']')+'.',overlap(k,a,b,true),'Giao chỉ số nguyên từ '+Math.max(0,k-b+1)+' đến '+Math.min(a-1,k)+'. Nếu cận trên nhỏ hơn cận dưới, giao rỗng.')
 n('convolution','Tích chập CT theo giao','Cho hai hình chữ nhật đơn vị CT trên '+wrap('[0,'+a+')')+' và '+wrap('[0,'+b+')')+'. Tính '+wrap('y('+m+'.5)')+'.',overlap(m+0.5,a,b),'Giao '+wrap('[0,'+a+']')+' với '+wrap('[t-'+b+',t]')+' tại '+(m+0.5)+'. Tích phân tích hai xung bằng chiều dài giao.')
 v('convolution','Tích chập FIR hữu hạn','Tìm dãy tích chập của '+wrap('x='+JSON.stringify(u))+' và '+wrap('h='+JSON.stringify(h))+', chỉ số đầu là 0.',discreteConv(u,h),'Mỗi mẫu là '+wrap('b x[n]+('+sign+')x[n-1]')+'. Dùng 0 ở ngoài phạm vi. Độ dài kết quả là 4.')
 n('convolution','Đỉnh tích chập hai xung','Hai xung chữ nhật CT cùng bắt đầu tại 0, đều biên độ '+p+', rộng '+a+' và '+b+'. Đầu ra có cực đại bằng bao nhiêu?',p*p*Math.min(a,b),'Tích biên độ là '+(p*p)+'. Giao lớn nhất khi xung ngắn hơn nằm trọn xung còn lại.')
 n('convolution','Mốc xuất hiện đầu ra','Xung DT thứ nhất bắt đầu tại '+s+', xung thứ hai tại '+p+'. Cả hai có mẫu đầu khác 0. Mẫu tích chập đầu tiên ở chỉ số nào?',s+p,'Tại chỉ số tổng hai mốc bắt đầu, đúng một cặp mẫu có tích khác 0.','Cơ bản')
 n('impulse','Chuẩn tổng tuyệt đối','Tính '+wrap('\\sum_n |h[n]|')+' với '+wrap('h[n]='+b+'('+r+')^n u[n]')+'.',b/(1-Math.abs(r)),'Lấy trị tuyệt đối trước, dùng tỉ số '+Math.abs(r)+' trong tổng hình học.')
 n('impulse','Sai phân đáp ứng bước','Cho '+wrap('s[n]='+a+'u[n-'+m+']-'+b+'u[n-'+(m+p)+']')+'. Tính hệ số của xung tại '+wrap('n='+ (m+p))+'.',-b,'Áp dụng '+wrap('h[n]=s[n]-s[n-1]')+' để mỗi bước thành delta tại đúng mốc.','Cơ bản')
 choice('impulse','Hỗ trợ h và nhân quả','Hệ LTI có '+wrap('h[n]='+b+'\\delta[n+('+s+')]')+'. Hệ có nhân quả không?', ['Có','Không'],s<=0?0:1,'Xung ở n='+(-s)+'. Nhân quả đòi hỏi h[n] bằng 0 với mọi n âm.','Cơ bản')
 n('impulse','Gain của hệ không nhớ','Hệ đã biết không nhớ và LTI. Nếu đáp ứng với '+wrap('x[n]=\\delta[n-'+p+']')+' có biên độ '+s+', hệ số khuếch đại là bao nhiêu?',s,'Xung dịch làm đáp ứng xung dịch theo. Hệ không nhớ chỉ đóng góp một delta cùng hệ số.','Cơ bản')
 n('equations','Truy hồi trạng thái nghỉ','Cho '+wrap('y[n]='+r+'y[n-1]+'+b+'u[n]')+', '+wrap('y[-1]=0')+'. Tính '+wrap('y['+m+']')+'.',dtRecurrence(r,b,Array(m+1).fill(1)).at(-1),'Bắt đầu ở 0 với '+wrap('y[0]='+b)+'. Mỗi bước nhân giá trị trước với '+r+' rồi cộng '+b+'.')
 n('equations','Trạng thái đầu DT','Cho '+wrap('y[n]='+r+'y[n-1]')+' với '+wrap('y[-1]='+b)+'. Tính '+wrap('y['+m+']')+'.',b*r**(m+1),'Từ n=−1 đến n='+m+' cần '+(m+1)+' lần nhân với '+r+'.')
 n('equations','Vi phân đáp ứng hằng','Cho '+wrap('y\\prime(t)+'+a+'y(t)='+b)+' với '+wrap('t>0,\\ y(0)=0')+'. Tìm giá trị xác lập.',b/a,'Nghiệm thuần nhất tắt dần vì a dương. Nghiệm riêng hằng thỏa '+wrap(a+'y='+b)+'.')
 n('equations','Hệ số hồi tiếp','Sơ đồ cài đặt '+wrap('y[n]+('+r+')y[n-'+m+']='+b+'x[n]')+'. Tìm hệ số nhánh hồi tiếp khi vẽ bộ cộng cho '+wrap('y[n]')+'.',-r,'Chuyển hạng có y trễ sang vế phải, đổi dấu hệ số.','Cơ bản')
 n('series','DC và trung bình','Xác định hệ số DC của '+wrap('x(t)='+s+'+'+a+'\\cos('+b+'t)+'+p+'\\sin('+2*b+'t)')+'.',s,'Tích phân cos và sin trên một chu kỳ chung đều bằng 0.','Cơ bản')
 n('series','CTFS hài cos','Tìm phần thực '+wrap('c_{'+m+'}')+' khi '+wrap('x(t)='+a+'\\cos('+m+'\\omega_0t)+'+b)+'.',a/2,'Phân tách cos thành hai mũ phức. Hệ số cho hài dương là nửa biên độ.','Cơ bản')
 n('series','CTFS hài sin','Tìm phần ảo '+wrap('c_{-'+m+'}')+' của '+wrap('x(t)='+s+'\\sin('+m+'\\omega_0t)')+'.',s/2,'Hệ số hài âm của sin là '+wrap('-A/(2j)=jA/2')+'.')
 n('series','CTFS xung tuần hoàn','Một xung tuần hoàn dương cao '+a+', chu kỳ '+N+' s, rộng '+b+' s trong mỗi chu kỳ. Tìm '+wrap('c_0')+'.',a*b/N,'Lấy diện tích mỗi chu kỳ '+(a*b)+' chia cho độ dài chu kỳ '+N+'.')
 n('series','DTFS xung một mẫu','Dãy tuần hoàn chu kỳ '+N+' có duy nhất mẫu ở n=0 bằng '+s+' trong mỗi chu kỳ. Tìm phần thực của '+wrap('c_{'+k+'}')+'.',s/N,'Tổng DTFS chỉ có mẫu n=0, tức mũ bằng 1, rồi chia N.')
 n('transform','CTFT tại DC','Với '+wrap('x(t)='+b+'e^{-'+a+'t}u(t)')+', tính '+wrap('X(j0)')+'.',b/a,'Tại DC hạt nhân bằng 1. Tích phân hàm mũ cho '+wrap(b+'/'+a)+'.','Cơ bản')
 n('transform','Phần ảo đáp ứng CT','Cho '+wrap('H(j\\omega)=1/('+a+'+j\\omega)')+'. Tính phần ảo tại '+wrap('\\omega='+s)+'.',-s/(a*a+s*s),'Nhân tử và mẫu với liên hợp '+wrap(a+'-j('+s+')')+'. Mẫu trở thành '+(a*a+s*s)+'.')
 n('transform','Đáp ứng tại Nyquist','Cho '+wrap('h[n]='+b+'(1/'+a+')^n u[n]')+'. Tính giá trị thực '+wrap('H(e^{j\\pi})')+'.',b*a/(a+1),'Tại '+wrap('\\Omega=\\pi')+' tỉ số mũ là '+wrap('-1/'+a)+'. Tổng hình học có số hạng đầu '+b+'.')
 n('transform','Phổ biên độ trễ thuần','Cho '+wrap('h[n]='+s+'\\delta[n-'+m+']')+'. Tìm biên độ của '+wrap('H(e^{j\\Omega})')+' ở bất kỳ tần số.',Math.abs(s),'Mũ pha do trễ có môđun 1, nên biên độ bằng trị tuyệt đối của hệ số xung.','Cơ bản')
 v('transform','Khôi phục phasor đầu vào','Tại một tần số, '+wrap('H='+a+'+j('+s+')')+' và đầu ra phức '+wrap('Y='+b+'+j'+m)+'. Nhập phần thực và ảo của X.',divideComplex([b,m],[a,s]),'Tính '+wrap('X=Y/H')+'. Nhân tử và mẫu với liên hợp của H, chia từng phần cho '+(a*a+s*s)+'.','Nâng cao')
 n('dft','DFT bin DC','Cho '+wrap('x='+JSON.stringify([a,b,sign,m]))+'. Với DFT 4 điểm, tính '+wrap('X[0]')+'.',a+b+sign+m,'Mũ bằng 1 ở k=0, nên cộng đủ bốn mẫu.','Cơ bản')
 n('dft','DFT bin giữa','Cho '+wrap('x='+JSON.stringify([m,a,sign,-b]))+'. Tính '+wrap('X[2]')+' của DFT 4 điểm.',m-a+sign+b,'Hệ số ở bin giữa lần lượt là 1, −1, 1, −1.')
 v('dft','DFT phasor 4 điểm','Cho '+wrap('x='+JSON.stringify([a,b,sign,m]))+'. Tính cặp thực, ảo của '+wrap('X['+(k%4)+']')+' trong DFT 4 điểm.',dft([a,b,sign,m])[k%4].map(x=>Math.abs(x)<1e-10?0:x),'Nhân với chuỗi '+wrap('e^{-j2\\pi kn/4}')+' tại bin đã cho và cộng riêng phần thực, phần ảo.')
 n('dft','Đệm cho tích chập','Tìm chiều dài DFT nhỏ nhất để tích chập tuyến tính dãy dài '+(a+2)+' và '+(b+1)+' bằng DFT.',a+b+2,'Đệm đủ '+wrap('L_x+L_h-1')+' để tránh quấn vòng.','Cơ bản')
 n('dft','Khoảng cách bin thực','Bộ lấy mẫu '+N*1000+' Hz, DFT '+(N*10+p*5)+' điểm. Bước bin bằng bao nhiêu Hz?',N*1000/(N*10+p*5),'Bước bin bằng tần số lấy mẫu chia số điểm DFT.','Cơ bản')
 n('sampling','Gập tần số biểu kiến','Cos '+(a*1000+p*100)+' Hz được lấy ở '+(b*1000)+' Hz. Tìm tần số biểu kiến trong nửa phổ dương.',alias(a*1000+p*100,b*1000),'Trừ bội gần nhất của fs rồi lấy trị tuyệt đối để thu tần số trong khoảng từ 0 đến fs/2.')
 n('sampling','Ngưỡng Nyquist của dải','Tín hiệu băng gốc có tần số cao nhất '+N*100+' Hz. Tính ngưỡng Nyquist mà fs phải vượt qua.',N*200,'Ngưỡng là 2 lần băng thông băng gốc tính theo Hz.','Cơ bản')
 n('sampling','Chu kỳ lấy mẫu','Bộ lấy mẫu hoạt động ở '+N+' kHz. Tính chu kỳ lấy mẫu bằng mili giây.',1/N,'Theo mili giây, phép đổi đơn vị làm chu kỳ bằng nghịch đảo tần số tính theo kHz.','Cơ bản')
 n('sampling','Tần số chuẩn hóa','Cos '+a*100+' Hz lấy mẫu ở '+N*100+' Hz. Tính hệ số c trong '+wrap('\\Omega=c\\pi')+' trước khi quy về khoảng chính.',2*a/N,'Dùng '+wrap('\\Omega=2\\pi f/f_s')+', rồi chia cho π.')
 n('laplace-roc','Cực bậc nhất','Tìm vị trí cực thực của '+wrap('H(s)=1/(s+('+s+'))')+'.',-s,'Đặt mẫu bằng 0 và giải s.','Cơ bản')
 choice('laplace-roc','ROC chọn nhánh CT','Cho '+wrap('X(s)=1/(s-('+s+')),\\ \\Re s'+(sign>0?'>':'<')+s)+'. Chọn phía thời gian.', ['Nhánh phải','Nhánh trái'],sign>0?0:1,'ROC ở phải cực cho nhánh phải. ROC ở trái cực cho nhánh trái có hệ số âm.','Cơ bản')
 n('laplace-roc','Cực phức liên hợp','Với mẫu số '+wrap('(s-('+s+'))^2+'+p*p)+', tìm độ lớn phần ảo của các cực.',p,'Đặt bình phương bằng '+(-p*p)+', lấy căn phức, thu '+wrap('\\pm j'+p)+'.')
 choice('laplace-roc','ROC ổn định hai cực','Cho cực '+wrap('-'+a+'\\quad \\text{và}\\quad '+b)+'. ROC nào chứa toàn bộ trục ảo?', [wrap('\\Re s<-'+a),wrap('-'+a+'<\\Re s<'+b),wrap('\\Re s>'+b),'Mọi ROC'],1,'Phần thực của trục ảo bằng 0, nằm giữa hai cực trái dấu.')
 n('laplace-roc','Dịch cực do nhân mũ','Tín hiệu nhánh phải đã có cực tại '+(-a)+'. Nhân tín hiệu với '+wrap('e^{('+s+')t}')+'. Cực mới ở đâu?',s-a,'Nhân mũ thay s bằng '+wrap('s-('+s+')')+' trong X. Điều kiện mẫu bằng 0 dịch cực đúng '+s+'.')
 n('laplace-system','Gain DC CT','Cho hệ nhân quả '+wrap('H(s)='+b+'/(s+'+a+')')+'. Tính độ lợi DC.',b/a,'Thế s=0, giá trị tồn tại vì cực âm và ROC bên phải cực.','Cơ bản')
 n('laplace-system','Phần dư tại gốc','Hệ nhân quả '+wrap('H(s)=1/(s+'+a+')')+' nhận bước biên độ '+b+'. Tìm hệ số của '+wrap('1/s')+' trong '+wrap('Y(s)')+'.',b/a,'Nhân Y với s rồi đặt s=0. Hạng từ cực kia không đóng góp vào giới hạn.')
 n('laplace-system','Cực từ mô hình vi phân','Cho '+wrap('y\\prime(t)+('+s+')y(t)='+a+'x(t)')+'. Tìm cực của hàm truyền ở trạng thái nghỉ.',-s,'Biến đổi thành '+wrap('(s+('+s+'))Y='+a+'X')+' và đặt mẫu bằng 0.','Cơ bản')
 n('laplace-system','Đáp ứng xung CT tại mốc','Cho hệ nhân quả '+wrap('H(s)='+b+'/(s+'+a+')')+', đầu vào '+wrap('\\delta(t-'+p+')')+'. Giá trị đầu ra tại '+wrap('t='+(p+m))+'> '+p+' là bao nhiêu?',b*Math.exp(-a*m),'Từ H được '+wrap('h(t)='+b+'e^{-'+a+'t}u(t)')+'. Xung trễ p dịch h, đối số hiệu bằng '+m+'.')
 v('laplace-system','Hai phần dư Laplace','Tách '+wrap(b+'/((s+'+a+')(s+'+(a+p)+'))')+' thành '+wrap('A/(s+'+a+')+B/(s+'+(a+p)+')')+'. Nhập A rồi B.',[b/p,-b/p],'Nhân với mẫu chung và thế lần lượt '+wrap('s=-'+a)+' và '+wrap('s=-'+(a+p))+'. Khoảng cách giữa các cực bằng '+p+'.','Nâng cao')
 n('z-roc','Bán kính cực DT','Cho '+wrap('X(z)=1/(1-('+r+')z^{-1})')+'. Nhập bán kính đường tròn qua cực.',Math.abs(r),'Cực tại '+r+', bán kính là trị tuyệt đối.','Cơ bản')
 choice('z-roc','ROC chọn nhánh DT','Phổ '+wrap('X(z)=1/(1-('+s+')z^{-1}),\\ |z|'+(sign>0?'>':'<')+Math.abs(s))+' tương ứng dãy đứng phía nào?', ['Nhánh phải','Nhánh trái'],sign>0?0:1,'Ngoài vòng cực chọn nhánh phải. Trong vòng cực chọn nhánh trái.','Cơ bản')
 n('z-roc','Mẫu đầu nhánh trái','Cho '+wrap('X(z)=1/(1-('+s+')z^{-1}),\\ |z|<'+Math.abs(s))+' với '+wrap('x[n]')+' nhánh trái. Tính '+wrap('x[-'+p+']')+'.',-(s**(-p)),'Dùng cặp '+wrap('-a^n u[-n-1]')+'. Thế n âm và nhớ dấu âm trước dãy.')
 n('z-roc','Z tại điểm thực','Cho '+wrap('x[n]=('+r+')^n u[n]')+'. Tính '+wrap('X('+b+')')+'.',1/(1-r/b),'Điểm đã cho nằm ngoài vòng cực. Tổng có tỉ số '+wrap(r+'/'+b)+'.')
 choice('z-roc','Vành chứa đường tròn đơn vị','Hệ có các cực bán kính '+z.toFixed(3)+' và '+(p+1)+'. Chọn ROC ổn định.',[wrap('|z|<'+z.toFixed(3)),wrap(z.toFixed(3)+'<|z|<'+(p+1)),wrap('|z|>'+ (p+1)),'Có thể chọn bất kỳ'],1,'Chỉ vành giữa chứa mọi điểm bán kính 1.')
 n('z-system','Gain DC và hồi tiếp','Cho hệ '+wrap('y[n]-('+r+')y[n-1]='+b+'x[n]')+' nhân quả. Tính '+wrap('H(1)')+'.',b/(1-r),'Biến đổi Z, được '+wrap('H(z)='+b+'/(1-('+r+')z^{-1})')+'. Thế z=1.')
 n('z-system','Đáp ứng bước qua Z','Cho '+wrap('H(z)='+b+'/(1-('+r+')z^{-1})')+' nhân quả. Với bước đơn vị, tính '+wrap('y['+p+']')+'.',b*(1-r**(p+1))/(1-r),'Tích chập bước với đáp ứng xung '+wrap(b+'('+r+')^n u[n]')+' là tổng đến đúng n='+p+'.')
 n('z-system','Từ H thành hệ số nhánh vào','Cho '+wrap('H(z)=('+a+'+('+s+')z^{-'+m+'})/(1-('+r+')z^{-1})')+'. Hệ số của '+wrap('x[n-'+m+']')+' trong phương trình là bao nhiêu?',s,'Nhân chéo và đổi '+wrap('z^{-'+m+'}')+' thành trễ '+m+' mẫu. Hệ số ở tử giữ nguyên.','Cơ bản')
 n('z-system','FIR tại tần số π','Cho '+wrap('H(z)='+a+'+('+s+')z^{-'+m+'}')+'. Tính giá trị thực '+wrap('H(e^{j\\pi})')+'.',a+s*(-1)**m,'Tại z=−1, mỗi trễ m đóng góp nhân tử '+wrap('(-1)^m')+'.')
 v('z-system','Nhân hai nhân tử mẫu','Quy đồng mẫu '+wrap('(1-('+r+')z^{-1})(1-'+z+'z^{-1})')+'. Nhập các hệ số của '+wrap('z^{-1},z^{-2}')+'.',[-r-z,r*z],'Dùng phân phối: hệ số bậc nhất bằng âm tổng hai cực, bậc hai bằng tích.','Nâng cao')
}
function texSignal(name,a,b,s){return 'Cho '+wrap(name+'='+a+'+('+s+')t+'+b+'t^2')+'.'}

const graphs = [
 ['rect','Xung chữ nhật','Sườn dựng lên ở đầu khoảng và hạ xuống ở cuối.'],
 ['tri','Xung tam giác','Hai đoạn xiên gặp nhau ở mốc giữa và về 0 ở hai đầu.'],
 ['cos','Cos bắt đầu ở cực đại','Tại t=0, cos bằng 1. Hai phía đối xứng.'],
 ['sin','Sin cắt trục theo chiều tăng','Tại t=0, sin bằng 0 và có đạo hàm dương.'],
 ['step','Bước đơn vị','Bằng 0 trước 0 và bằng 1 từ 0 trở đi.'],
 ['exp','Mũ suy giảm một phía','Bắt đầu với giá trị 1 và giảm dần về 0 sau gốc.']
]
for(const [shape,label,why] of graphs) {
 const options=[shape,...graphs.filter(([s])=>s!==shape).slice(0,3).map(([s])=>s)]
 const i=questions.length%4
 options.splice(i,0,options.shift())
 add('operations','Nhận diện đồ thị','graph','Chọn đồ thị '+label.toLocaleLowerCase('vi')+'.',i,why,{options},'Cơ bản')
}

export const bank = Object.freeze(questions)
export const diagnostic = [
 ...lessons.flatMap(l=>bank.filter(q=>q.lesson===l.id && q.difficulty==='Lý thuyết').slice(0,1)),
 ...lessons.flatMap(l=>bank.filter(q=>q.lesson===l.id && q.kind!=='choice' && q.kind!=='graph').slice(0,1)),
 ...['classify','operations','convolution','transform','laplace-system','z-system'].map(id=>bank.filter(q=>q.lesson===id && q.kind!=='choice').at(-1))
]
const mockChapters=['signals','lti','fourier','laplace','z']
export const mocks = Array.from({length:10},(_,i)=>{
 const questions=mockChapters.flatMap((chapter,c)=>{
   const chapterItems=bank.filter(q=>q.chapter===chapter && q.kind!=='graph')
   const theory=chapterItems.filter(q=>q.difficulty==='Lý thuyết')
   const applied=chapterItems.filter(q=>q.difficulty!=='Lý thuyết')
   const selected=[theory[(i*2+c)%theory.length]]
   for(let offset=0;offset<3;offset++)selected.push(applied[(i*7+c*3+offset*3)%applied.length])
   return selected
 }).filter(Boolean).map(q=>q.kind==='choice'?q:asChoice(q,i))
 return {id:i+1,questions,minutes:35}
})
function asChoice(q,seed) {
 const correct = q.kind==='vector'?q.answer.join('; '):String(Number(q.answer.toPrecision(10)))
 const floats = [1,-1,2].map((delta,i)=>q.kind==='vector' ?
   q.answer.map((x,j)=>Number((x+(i===0 && j>0?0:delta)).toPrecision(10))).join('; ') :
   String(Number((q.answer+delta*(Math.abs(q.answer)||1)*0.2).toPrecision(10))))
 const values=[correct,...floats]
 const offset=(Number(q.id.slice(3))+seed)%4
 return {...q,kind:'choice',options:[...values.slice(offset),...values.slice(0,offset)],answer:mod(-offset,4),originalKind:q.kind,exactAnswer:q.answer}
}

export const patterns = [
 ['operations','Đổi mốc đồ thị','Gặp đối số dạng ax+b và một tín hiệu đã vẽ.',null,''],
 ['properties','Phân loại một hệ đã cho','Đề cho quan hệ vào–ra và yêu cầu chứng minh từng tính chất.',null,''],
 ['convolution','Tích chập từ hỗ trợ','Đề cho hai tín hiệu hữu hạn, tìm từng khoảng đầu ra.',null,''],
 ['equations','Từ phương trình đến đáp ứng','Nhận diện các nhánh trễ, hệ số và điều kiện đầu.',null,''],
 ['transform','Suy từ tín hiệu ra về tín hiệu vào','Tách từng thành phần phổ rồi chia theo H ở đúng tần số.',null,''],
 ['laplace-system','Từ đáp ứng tần số đến h và y','Đọc phân thức theo s, xác định ROC, tách phân thức.',null,''],
 ['z-system','Từ h[n] sang Z rồi truy hồi','Tách các dãy mũ, khảo sát BIBO, khử mẫu và tính đầu ra.',null,''],
 ['series','Hệ số của sóng tuần hoàn','Nhận diện hài DC, khai triển Euler và liên hợp.',null,''],
 ['sampling','Lấy mẫu và chồng phổ','Tìm băng thông, so với fs/2, xem tần số theo modulo fs.',null,''],
 ['dft','Tổng DFT và tích chập vòng','Chọn N, tìm mũ tại bin rồi kiểm chiều dài đệm.',null,''],
]
