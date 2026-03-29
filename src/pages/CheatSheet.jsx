import { useState } from 'react';
import { Link } from 'react-router-dom';
import './CheatSheet.css';

const cheatData = [
  {
    category: '파일 권한 & 특수비트',
    icon: '🔐',
    color: '#0d8bd7',
    items: [
      { cmd: 'chmod 755 file', desc: '소유자 rwx, 그룹/기타 r-x' },
      { cmd: 'chmod u+x file', desc: '소유자에게 실행 권한 추가' },
      { cmd: 'chmod 4755 file', desc: 'SetUID 설정 (rws-------)' },
      { cmd: 'chmod 2755 dir', desc: 'SetGID 설정 (---rws---)' },
      { cmd: 'chmod 1777 /tmp', desc: 'Sticky Bit (-------rwt)' },
      { cmd: 'umask 022', desc: '파일 644, 디렉터리 755가 기본 생성 권한' },
      { cmd: 'chown user:group f', desc: '소유자/그룹 동시 변경' },
    ],
  },
  {
    category: '사용자 & 그룹 관리',
    icon: '👤',
    color: '#ff9800',
    items: [
      { cmd: 'useradd -m -s /bin/bash user', desc: '홈 디렉터리 생성, bash 셸 지정' },
      { cmd: 'usermod -aG sudo user', desc: '그룹에 추가 (-a 없으면 기존 그룹 교체)' },
      { cmd: 'userdel -r user', desc: '사용자 + 홈 디렉터리 삭제' },
      { cmd: 'passwd -l user', desc: '비밀번호 잠금 (계정 비활성화)' },
      { cmd: 'chage -M 90 -W 14 user', desc: '비밀번호 최대 90일, 14일 전 경고' },
      { cmd: 'id user', desc: 'UID, GID, 소속 그룹 확인' },
      { cmd: 'su - user', desc: '환경변수 포함 전환 (- 중요!)' },
    ],
  },
  {
    category: '프로세스 관리',
    icon: '⚡',
    color: '#10b981',
    items: [
      { cmd: 'ps aux | grep nginx', desc: 'nginx 프로세스 검색 (BSD 형식)' },
      { cmd: 'ps -ef | grep pid', desc: '전체 프로세스 목록 (UNIX 형식)' },
      { cmd: 'kill -9 PID', desc: 'SIGKILL — 강제 종료, 무시 불가!' },
      { cmd: 'kill -15 PID', desc: 'SIGTERM — 정상 종료 요청 (기본값)' },
      { cmd: 'nice -n 10 cmd', desc: '낮은 우선순위 실행 (-20~19, 낮을수록 높음)' },
      { cmd: 'nohup cmd &', desc: '로그아웃 후에도 실행 (SIGHUP 무시)' },
      { cmd: 'jobs / fg / bg', desc: '백그라운드 작업 관리' },
    ],
  },
  {
    category: 'tar & 압축',
    icon: '📦',
    color: '#8b5cf6',
    items: [
      { cmd: 'tar -czvf out.tar.gz dir/', desc: 'gzip 압축 생성' },
      { cmd: 'tar -cjvf out.tar.bz2 dir/', desc: 'bzip2 압축 생성' },
      { cmd: 'tar -cJvf out.tar.xz dir/', desc: 'xz 압축 생성' },
      { cmd: 'tar -xzvf file.tar.gz', desc: 'gzip 압축 해제' },
      { cmd: 'tar -tvf file.tar.gz', desc: '압축 목록 확인 (해제 안함)' },
      { cmd: 'tar -xvf f.tar -C /dest/', desc: '지정 디렉터리에 추출' },
      { cmd: 'rsync -avz src/ dst/', desc: '증분 동기화 (권한/시간 보존)' },
    ],
  },
  {
    category: 'rpm & yum / dpkg & apt',
    icon: '📋',
    color: '#f59e0b',
    items: [
      { cmd: 'rpm -ivh pkg.rpm', desc: '설치 (v=verbose, h=hash 진행바)' },
      { cmd: 'rpm -qa | grep pkg', desc: '설치된 패키지 목록 검색' },
      { cmd: 'rpm -qf /path/to/file', desc: '파일 소속 패키지 확인' },
      { cmd: 'rpm -V pkg', desc: '패키지 파일 변조 검증' },
      { cmd: 'yum install pkg', desc: '의존성 자동 해결 설치' },
      { cmd: 'apt install / apt purge', desc: 'Debian 계열 설치 / 완전삭제' },
      { cmd: 'dpkg -l | grep pkg', desc: '설치된 deb 패키지 목록' },
    ],
  },
  {
    category: 'vi / vim',
    icon: '📝',
    color: '#06b6d4',
    items: [
      { cmd: 'i / a / o', desc: '입력모드 진입 (현재 앞/현재 뒤/다음줄)' },
      { cmd: 'ESC + :wq', desc: '저장 후 종료 (ZZ로도 가능)' },
      { cmd: 'ESC + :q!', desc: '강제 종료 (저장 안함)' },
      { cmd: 'dd / yy / p', desc: '줄 삭제 / 복사 / 붙여넣기' },
      { cmd: ':%s/old/new/g', desc: '전체 파일 치환' },
      { cmd: '/pattern', desc: '앞으로 검색 (n=다음, N=이전)' },
      { cmd: 'gg / G / nG', desc: '파일처음 / 파일끝 / n번줄 이동' },
    ],
  },
  {
    category: 'systemd & 서비스',
    icon: '⚙️',
    color: '#ec4899',
    items: [
      { cmd: 'systemctl start svc', desc: '서비스 시작' },
      { cmd: 'systemctl enable svc', desc: '부팅 시 자동 시작 등록' },
      { cmd: 'systemctl status svc', desc: '서비스 상태 및 최근 로그 확인' },
      { cmd: 'systemctl list-units --type=service', desc: '실행 중인 서비스 목록' },
      { cmd: 'journalctl -u svc -n 50', desc: '서비스 최근 50줄 로그' },
      { cmd: 'journalctl -b', desc: '현재 부팅 이후 로그' },
      { cmd: 'systemctl get-default', desc: '현재 기본 target 확인' },
    ],
  },
  {
    category: 'LVM & 디스크',
    icon: '💾',
    color: '#14b8a6',
    items: [
      { cmd: 'fdisk /dev/sdb', desc: 'MBR 파티션 관리 (n=생성, d=삭제, w=저장)' },
      { cmd: 'mkfs.ext4 /dev/sdb1', desc: 'ext4 파일시스템 포맷' },
      { cmd: 'pvcreate /dev/sdb', desc: 'LVM Physical Volume 생성' },
      { cmd: 'vgcreate vg0 /dev/sdb', desc: 'Volume Group 생성' },
      { cmd: 'lvcreate -L 20G -n lv0 vg0', desc: 'Logical Volume 20GB 생성' },
      { cmd: 'lvextend -L +10G /dev/vg0/lv0', desc: 'LV 크기 10GB 확장' },
      { cmd: 'resize2fs /dev/vg0/lv0', desc: 'ext4 파일시스템 크기 반영' },
    ],
  },
  {
    category: '셸 & 환경변수',
    icon: '🐚',
    color: '#84cc16',
    items: [
      { cmd: 'echo $SHELL', desc: '현재 사용 중인 셸 경로' },
      { cmd: 'chsh -s /bin/zsh', desc: '로그인 셸 변경' },
      { cmd: 'export PATH=$PATH:/opt/bin', desc: 'PATH에 경로 추가' },
      { cmd: 'source ~/.bashrc', desc: '설정 파일 즉시 재적용 (. ~/.bashrc도 동일)' },
      { cmd: 'env | grep VAR', desc: '환경변수 확인' },
      { cmd: '/etc/shells', desc: '사용 가능한 셸 목록 파일' },
      { cmd: '/etc/profile → ~/.bash_profile → ~/.bashrc', desc: '로그인셸 설정 로드 순서' },
    ],
  },
  {
    category: '시스템 모니터링',
    icon: '📊',
    color: '#f97316',
    items: [
      { cmd: 'top / htop', desc: '실시간 CPU/메모리/프로세스 모니터링' },
      { cmd: 'vmstat 1 5', desc: '가상메모리/CPU/I/O 통계 1초 간격 5회' },
      { cmd: 'iostat -x 1', desc: '디스크 I/O 상세 통계' },
      { cmd: 'free -h', desc: '메모리/스왑 사용량 (사람이 읽기 쉬운 형식)' },
      { cmd: 'df -h', desc: '파일시스템 사용량' },
      { cmd: 'ss -tulnp', desc: '열린 포트/소켓 목록 (netstat 대체)' },
      { cmd: 'uptime', desc: '가동 시간, load average (1/5/15분 평균)' },
    ],
  },
];

const examTips = [
  { no: '1', tip: 'MBR = 512바이트 (446 부트로더 + 64 파티션테이블 + 2 시그니처)', stars: 5 },
  { no: '2', tip: 'GRUB2 설정: /boot/grub2/grub.cfg (직접 수정 금지 → grub2-mkconfig 사용)', stars: 5 },
  { no: '3', tip: 'kill -9 = SIGKILL (무시 불가), kill -15 = SIGTERM (기본값, 무시 가능)', stars: 5 },
  { no: '4', tip: 'GPL = Copyleft, MIT/BSD = Permissive. 배포 시 소스 공개 의무는 GPL만', stars: 5 },
  { no: '5', tip: 'usermod -aG (추가) vs usermod -G (교체). -a 없으면 기존 그룹 모두 날아감!', stars: 5 },
  { no: '6', tip: 'umask 022 → 파일 644, 디렉터리 755. (666-022=644, 777-022=755)', stars: 4 },
  { no: '7', tip: 'SetUID(4000)=rws, SetGID(2000)=rws 그룹, Sticky(1000)=rwt(기타)', stars: 4 },
  { no: '8', tip: 'ps aux (BSD 형식, %CPU/%MEM 포함) vs ps -ef (UNIX 형식)', stars: 4 },
  { no: '9', tip: 'Debian=dpkg/apt, RedHat=rpm/yum/dnf, SUSE=zypper, Arch=pacman', stars: 4 },
  { no: '10', tip: 'vi 저장종료: :wq 또는 ZZ. 강제종료: :q! 또는 ZQ', stars: 4 },
  { no: '11', tip: 'RAID 0=성능, RAID 1=미러링(1개 허용), RAID 5=패리티(1개 허용), RAID 6=이중패리티(2개 허용)', stars: 4 },
  { no: '12', tip: 'load average > CPU 코어 수 → 과부하. 4코어에서 4.0이면 100%', stars: 3 },
  { no: '13', tip: 'nohup cmd & → 로그아웃 후에도 실행. 출력은 nohup.out', stars: 3 },
  { no: '14', tip: 'syslog 심각도: 0=emerg, 1=alert, 2=crit, 3=err, 4=warning, 5=notice, 6=info, 7=debug', stars: 3 },
  { no: '15', tip: 'X 윈도우: 서버=하드웨어 관리, 클라이언트=애플리케이션. DISPLAY=:0.0 (환경변수)', stars: 3 },
];

function CheatSheet() {
  const [searchQ, setSearchQ] = useState('');
  const [activeTab, setActiveTab] = useState('commands');

  const filtered = cheatData.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      !searchQ || item.cmd.toLowerCase().includes(searchQ.toLowerCase()) || item.desc.includes(searchQ)
    ),
  })).filter(cat => !searchQ || cat.items.length > 0);

  return (
    <div className="cheat-page">
      <div className="cheat-hero">
        <div className="page-container">
          <div className="cheat-hero-content animate-fade-in-up">
            <Link to="/" className="back-link">← 홈으로</Link>
            <h1 className="cheat-title">📋 핵심 요약 치트시트</h1>
            <p className="cheat-desc">리눅스 마스터 2급 시험 직전 빠르게 복습할 핵심 명령어와 개념을 정리했습니다.</p>
          </div>
        </div>
      </div>

      <div className="page-container cheat-container">
        {/* Tab */}
        <div className="cheat-tabs">
          <button className={`cheat-tab ${activeTab === 'commands' ? 'active' : ''}`} onClick={() => setActiveTab('commands')}>
            💻 명령어 카드
          </button>
          <button className={`cheat-tab ${activeTab === 'tips' ? 'active' : ''}`} onClick={() => setActiveTab('tips')}>
            🎯 시험 핵심 TIP
          </button>
        </div>

        {activeTab === 'commands' && (
          <>
            <div className="cheat-search-wrap">
              <input
                className="cheat-search"
                placeholder="🔍 명령어 또는 설명 검색..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
              />
              {searchQ && <button className="cheat-search-clear" onClick={() => setSearchQ('')}>✕</button>}
            </div>

            <div className="cheat-grid">
              {filtered.map((cat, i) => (
                <div key={i} className="cheat-card glass-card animate-fade-in-up">
                  <div className="cheat-card-header" style={{ borderBottomColor: `${cat.color}40` }}>
                    <span className="cheat-cat-icon">{cat.icon}</span>
                    <h3 className="cheat-cat-title" style={{ color: cat.color }}>{cat.category}</h3>
                  </div>
                  <div className="cheat-items">
                    {cat.items.map((item, j) => (
                      <div key={j} className="cheat-item">
                        <code className="cheat-cmd" style={{ color: cat.color }}>{item.cmd}</code>
                        <span className="cheat-item-desc">{item.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'tips' && (
          <div className="tips-list">
            {examTips.map((tip, i) => (
              <div key={i} className="tip-item glass-card animate-fade-in-up">
                <div className="tip-no">#{tip.no}</div>
                <div className="tip-content">
                  <div className="tip-stars">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <span key={si} className={si < tip.stars ? 'tip-star filled' : 'tip-star'}>★</span>
                    ))}
                  </div>
                  <p className="tip-text">{tip.tip}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CheatSheet;
