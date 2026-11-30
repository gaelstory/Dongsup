/*
 * 손덜 사이트 설정
 *
 * ★ 표시가 있는 값은 실제 정보로 바꿔야 하는 자리표시자입니다. 자리표시자가 남아 있으면
 *   브라우저 개발자 도구 콘솔에 "[손덜] config.js 자리표시자: ..." 안내가 한 줄 뜹니다(오류가 아니라 안내입니다).
 *   이 파일을 바꾸면 모든 페이지의 이름, 이메일, 전화, 카카오톡 버튼, 상담 시간, 푸터 사업자 정보가 함께 바뀝니다.
 *   (각 HTML에도 같은 값이 기본 글자로 적혀 있습니다. 스크립트가 꺼진 환경까지 맞추려면 그곳도 함께 고치세요.)
 *
 * 가격은 이 파일에 두지 않습니다. 가격을 바꿀 때 고칠 곳은 README.md의 "가격을 바꾸면 고칠 곳"에 있습니다.
 */
window.STUDIO_CONFIG = {
  name: "손덜",                        // ★ 상표 검색 뒤 확정. 바꾸면 헤더, 푸터, 의뢰서, 대화상자의 이름이 함께 바뀝니다
  nameEn: "Sondeol",
  tagline: "회사의 일을 먼저 보고, 필요한 것을 만듭니다",

  email: "hello@example.com",          // ★ [입력 필요] 상담을 받을 이메일 주소
  phone: "010-0000-0000",              // ★ [입력 필요] 상담 전화번호 (문자 의뢰서도 이 번호로 갑니다)
  kakaoUrl: "",                        // ★ [입력 필요] 카카오톡 채널 주소 (예: https://pf.kakao.com/_xxxxx)
                                       //   비우면 카카오톡 버튼과 문구가 모두 숨겨집니다.

  hours: "평일 10:00~19:00",
  replyPromise: "영업일 기준 24시간 안에",   // ★ 지킬 수 있는 시간으로
  diagnosisMinutes: 30,                // ★ 무료 진단 통화 시간(분). 문구 "30분"이 이 값으로 바뀝니다
  warrantyDays: 30,                    // ★ 시스템과 앱의 오픈 후 무상 오류 수정 기간(일)

  // "상담부터 제작까지 한 사람이 맡습니다" 약속 줄. 대표 한 사람이 직접 상담하고 만드는 경우에만 true로 두세요.
  // business.owner에 실제 이름이 들어가야 보입니다.
  oneMaker: true,

  /*
   * 진단 신청서 자동 접수 (선택)
   * 비어 있으면: 제출 버튼이 "신청서 완성하기"가 되고, 완성된 신청서를 메일 앱, 문자, 복사로 보내는 화면이 나옵니다.
   * 채우면: 제출 버튼이 "신청서 보내기"가 되고, 아래 주소로 바로 전송합니다. 전송에 실패하면 위의 세 가지 길을 보여 줍니다.
   *
   * [방법 1] Formspree (가장 간단, 이메일로 받기)
   *   1. formspree.io 에 가입하고 New Form을 만듭니다. 받을 이메일 주소를 인증합니다.
   *   2. 폼 주소(https://formspree.io/f/xxxxxxx)를 복사해 FORM_ENDPOINT에 넣습니다.
   *   3. FORM_ENDPOINT_FORMAT은 "json" 그대로 둡니다.
   *   4. FORM_PROCESSOR에 "Formspree (미국 소재, 신청서 접수와 전달)"처럼 적습니다. 개인정보 안내에 처리 위탁으로 표시됩니다.
   *
   * [방법 2] 구글 Apps Script 웹 앱 (구글 시트에 쌓기)
   *   1. 구글 시트를 하나 만들고 [확장 프로그램 > Apps Script]를 엽니다.
   *   2. 아래 코드를 붙여 넣고 저장합니다.
   *        function doPost(e) {
   *          var p = e.parameter;
   *          SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
   *            new Date(), p.name, p.phone, p.email, p.replyBy, p.services, p.industry, p.staff, p.hpPlan,
   *            p.likedWorks, p.reference, p.features, p.materials, p.pains, p.painsEtc, p.tools, p.scale,
   *            p.users, p.calc, p.demo, p.timeline, p.message, p.from, p.consentAt
   *          ]);
   *          return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
   *        }
   *   3. [배포 > 새 배포 > 유형: 웹 앱], 실행 사용자 "나", 액세스 권한 "모든 사용자"로 배포합니다.
   *   4. 나오는 웹 앱 주소(https://script.google.com/macros/s/.../exec)를 FORM_ENDPOINT에 넣고,
   *      FORM_ENDPOINT_FORMAT을 "form"으로 바꿉니다.
   *   5. FORM_PROCESSOR에 "Google (구글 시트에 신청서 보관)"처럼 적습니다.
   *
   * 연결한 뒤에는 실제로 한 번 제출해서 메일이나 시트에 들어오는지 꼭 확인하세요.
   */
  FORM_ENDPOINT: "",
  FORM_ENDPOINT_FORMAT: "json",        // "json" (Formspree 등) 또는 "form" (구글 Apps Script 등, URL 인코딩 폼)
  FORM_PROCESSOR: "",                  // 외부 폼 서비스를 쓰면 서비스 이름. 개인정보 안내에 "처리 위탁" 줄로 나옵니다

  business: {
    company: "손덜",
    owner: "[대표자명]",               // ★ [입력 필요]
    regNo: "[000-00-00000]",           // ★ [입력 필요] 사업자등록번호
    address: "[사업장 주소]",            // ★ [입력 필요]
    mailOrderNo: ""                    // 통신판매업 신고번호. 있을 때만 푸터에 표시됩니다
  },

  /*
   * 고객 후기. 비어 있으면 후기 구역이 사이트 어디에도 나오지 않습니다.
   * 실제 고객에게 서면(문자, 메일 포함)으로 동의를 받은 뒤에만 채우세요. 직접 지어낸 후기, 지인이나 직원의 후기를 일반 고객 후기처럼
   * 올리는 것, 할인이나 무료 제작을 해 주고 그 사실을 적지 않는 것은 표시광고법 위반입니다.
   *
   * ▼ 아래는 "형식 견본"입니다. 내용은 지어낸 것이니 절대 그대로 공개하지 마세요. (published가 false라 화면에 나오지 않습니다)
   * {
   *   published: false,                      // true로 바꿔야 나옵니다
   *   consent: "2027-03-02 문자로 게시 동의 받음",   // 동의받은 날짜와 방법. 비어 있으면 나오지 않습니다
   *   company: "(견본) ○○유통",              // 공개를 허락받은 상호. 허락이 없으면 "식자재 유통업체"처럼 업종만
   *   size: "직원 12명",
   *   person: "(견본) 대표 ○○○", role: "대표",
   *   services: ["automation"],              // total | homepage | automation | apps → 그 페이지에도 나옵니다
   *   quote: "(견본) 고객이 실제로 한 말을 그대로 적습니다. 고쳐 쓰지 않습니다.",
   *   measure: { what: "주문 입력에 쓰는 시간", before: "하루 6시간", after: "하루 1시간", people: "담당 5명 → 2명",
   *              period: "2027년 1~2월", method: "고객사 업무 일지 기준" },   // 측정한 숫자가 없으면 measure를 통째로 지웁니다
   *   compensation: "없음",                   // 할인, 무료 제작 등 대가가 있었다면 "제작비 30% 할인을 받고 작성" 식으로. 카드 맨 위에 표시됩니다
   *   date: "2027-03"
   * }
   */
  testimonials: []
};
