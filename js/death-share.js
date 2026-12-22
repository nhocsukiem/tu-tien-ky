// A self-contained PNG for the end of a life. The art is embedded as a data URL
// so canvas export also works when the game is opened directly from index.html.
const DeathShare=(()=>{
  const width=1200,height=1320,gold='#f1cc82',cream='#fff2d3',muted='#d3d8d2';
  const limit=(value,max)=>Math.max(0,Math.min(max,Number(value)||0));
  const text=(ctx,value,x,y,size,color=cream,{weight='700',align='left',maxWidth,family='"Times New Roman","Noto Serif",serif'}={})=>{
    ctx.fillStyle=color;ctx.textAlign=align;
    ctx.font=`${weight} ${size}px ${family}`;
    const string=String(value);
    while(maxWidth&&ctx.measureText(string).width>maxWidth&&size>19){
      size-=2;ctx.font=`${weight} ${size}px ${family}`;
    }
    ctx.fillText(string,x,y,maxWidth);
    ctx.textAlign='left';
  };
  const panel=(ctx,x,y,w,h,alpha=.82)=>{
    ctx.fillStyle=`rgba(8,20,30,${alpha})`;ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='rgba(244,204,124,.9)';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
    ctx.strokeStyle='rgba(244,204,124,.35)';ctx.lineWidth=1;ctx.strokeRect(x+7,y+7,w-14,h-14);
  };
  const line=(ctx,x1,y1,x2,y2)=>{
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  };
  const screenshotData=state=>{
    const years=Math.max(0,Math.floor((state.m-192)/12));
    const age=Math.floor(state.m/12),visits=limit(state.world?.progress?.exploreVisits,1000000);
    const quality=(state.milestones||[]).filter(row=>row.gen===state.gen).at(-1)?.quality||'Chưa ghi nhận';
    const daoScore=DaoCo.predict(state)?.score||0;
    const recent=Array.isArray(state.log)?state.log:[];
    const alchemySuccess=recent.filter(row=>row.kind==='alchemy'&&row.t?.startsWith('Luyện thành công ')).length;
    const harvests=recent.filter(row=>row.kind==='herb'&&
      (row.t?.startsWith('Thu 1 gốc ')||row.t?.startsWith('Đã thu hoạch '))).length;
    return {name:String(state.name||'Vô danh'),age,years,visits,quality,daoScore,
      realm:REALMS[state.realm]||'Luyện Khí',realmIndex:state.realm,
      qi:Math.floor(state.qi||0),qiTarget:state.realm<TOP?need(state):1,life:Math.floor(state.life||0),
      alchemy:Math.floor(state.alch||0),alchemySuccess,harvests,
      legacy:Math.floor(state.pts||0),gen:state.gen};
  };
  const radar=(ctx,info)=>{
    const cx=893,cy=880,r=108,labels=['Cảnh giới','Tu vi','Đạo Cơ','Luyện đan','Ngoại du','Thọ nguyên'];
    const values=[limit(info.realmIndex/TOP*100,100),limit(info.qi/info.qiTarget*100,100),
      limit(info.daoScore,100),limit(info.alchemy/30*100,100),limit(info.visits/30*100,100),
      limit(info.age/Math.max(1,info.life)*100,100)];
    const point=(i,scale)=>{
      const angle=-Math.PI/2+i*Math.PI/3;
      return [cx+Math.cos(angle)*r*scale,cy+Math.sin(angle)*r*scale];
    };
    ctx.strokeStyle='rgba(245,209,143,.34)';ctx.lineWidth=1;
    for(const scale of [.25,.5,.75,1]){
      ctx.beginPath();for(let i=0;i<6;i++){const [x,y]=point(i,scale);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
      ctx.closePath();ctx.stroke();
    }
    for(let i=0;i<6;i++){const [x,y]=point(i,1);line(ctx,cx,cy,x,y)}
    ctx.beginPath();values.forEach((value,i)=>{const [x,y]=point(i,Math.max(.08,value/100));i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
    ctx.closePath();ctx.fillStyle='rgba(255,202,89,.5)';ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.stroke();
    labels.forEach((label,i)=>{
      const [x,y]=point(i,1.35);
      text(ctx,label,x,y,18,cream,{align:'center',maxWidth:150,family:'Arial,sans-serif'});
    });
    text(ctx,'Chỉ số quy đổi từ tiến trình kiếp này',893,1061,16,muted,{weight:'400',align:'center',family:'Arial,sans-serif'});
  };
  async function make(state){
    const info=screenshotData(state),art=new Image();
    await new Promise((resolve,reject)=>{art.onload=resolve;art.onerror=reject;art.src=DEATH_ACHIEVEMENT_ART});
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
    ctx.drawImage(art,0,0,width,height);
    const shade=ctx.createLinearGradient(0,0,0,height);
    shade.addColorStop(0,'rgba(5,12,23,.53)');shade.addColorStop(.28,'rgba(5,12,23,.2)');
    shade.addColorStop(.42,'rgba(5,12,23,.57)');shade.addColorStop(.78,'rgba(5,12,23,.7)');
    shade.addColorStop(1,'rgba(5,12,23,.28)');ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.strokeRect(18,18,width-36,height-36);
    ctx.lineWidth=1;ctx.strokeRect(28,28,width-56,height-56);
    text(ctx,'THÂM UYÊN',600,78,58,gold,{align:'center',maxWidth:850});
    text(ctx,'KIẾP NÀY ĐÃ KẾT THÚC',600,130,27,cream,{align:'center',maxWidth:900});
    text(ctx,'MỘT KIẾP TU TIÊN',600,225,72,gold,{align:'center',maxWidth:1060});
    text(ctx,'Hữu hạn nhân sinh, vô hạn tu đạo.',600,260,27,cream,{weight:'400',align:'center'});
    text(ctx,info.name,600,320,43,gold,{align:'center',maxWidth:850});
    panel(ctx,220,350,760,120,.77);
    text(ctx,'CẢNH GIỚI CUỐI CÙNG',600,389,25,muted,{weight:'400',align:'center'});
    text(ctx,info.realm,600,445,52,gold,{align:'center',maxWidth:690});
    const cards=[['THỌ NGUYÊN',`${info.age} / ${info.life} tuổi`],['TU HÀNH',`${info.years} năm`],
      ['PHẨM ĐẠO CƠ',info.quality],['ĐẠO DUYÊN',`+${fmtNum(info.legacy)}`]];
    cards.forEach(([label,value],i)=>{
      const x=31+i*289;panel(ctx,x,480,271,127,.82);
      text(ctx,label,x+135.5,523,19,muted,{weight:'400',align:'center',maxWidth:245});
      text(ctx,value,x+135.5,571,30,gold,{align:'center',maxWidth:245});
    });
    panel(ctx,31,642,552,445,.86);panel(ctx,617,642,552,445,.86);
    text(ctx,'THÀNH TỰU KIẾP NÀY',307,693,31,gold,{align:'center',maxWidth:500});
    const rows=[['Đại cảnh giới đã vượt',`${info.realmIndex} bậc`],['Luyện đan trong nhật ký',`${info.alchemySuccess} lượt ghi nhận`],
      ['Thu hoạch trong nhật ký',`${info.harvests} lượt ghi nhận`],['Khám phá Thiên Địa',`${info.visits} lượt`]];
    rows.forEach(([label,value],i)=>{
      const y=754+i*81;
      ctx.strokeStyle='rgba(244,204,124,.42)';ctx.lineWidth=1;if(i)line(ctx,64,y-31,550,y-31);
      ctx.fillStyle='rgba(244,204,124,.14)';ctx.beginPath();ctx.arc(100,y-7,24,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=gold;ctx.stroke();text(ctx,'✦',100,y+2,26,gold,{align:'center'});
      text(ctx,label,147,y-7,25,cream,{maxWidth:385,family:'Arial,sans-serif'});
      text(ctx,value,147,y+23,22,gold,{weight:'400',maxWidth:385,family:'Arial,sans-serif'});
    });
    text(ctx,'Nhật ký chỉ giữ 120 mục gần nhất; không phải tổng cả kiếp',307,1064,15,muted,
      {weight:'400',align:'center',maxWidth:480,family:'Arial,sans-serif'});
    text(ctx,'DẤU ẤN TU HÀNH',893,693,31,gold,{align:'center',maxWidth:500});
    radar(ctx,info);
    text(ctx,'Kiếp này dẫu dừng lại, nhưng đạo tâm vẫn còn.',600,1162,31,cream,{weight:'400',align:'center',maxWidth:1060});
    text(ctx,'Luân hồi tái khởi, lại một hành trình mới.',600,1204,31,cream,{weight:'400',align:'center',maxWidth:1060});
    text(ctx,`THÂM UYÊN  ·  ${APP_VERSION.toUpperCase()}  ·  KIẾP ${fmtNum(info.gen)}`,600,1274,22,gold,{align:'center',family:'Arial,sans-serif'});
    const data=canvas.toDataURL('image/png');
    const binary=atob(data.slice(data.indexOf(',')+1)),bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));
    return {file:new File([bytes],`tham-uyen-kiep-${info.gen}.png`,{type:'image/png'}),data,summary:info};
  }
  async function show(state){
    const panel=$('deathShare'),preview=$('deathSharePreview'),status=$('deathShareStatus');
    const share=$('deathShareButton'),download=$('deathDownloadButton');
    panel.hidden=false;preview.hidden=true;share.hidden=true;download.disabled=true;
    status.textContent='Đang tạo ảnh thành tích…';
    try{
      const image=await make(state);
      if(!S.dead||S.gen!==state.gen)return;
      preview.src=image.data;preview.alt=`Ảnh tổng kết kiếp ${state.gen} của ${state.name}`;preview.hidden=false;
      download.disabled=false;
      let canShare=false;
      try{canShare=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[image.file]})}
      catch(error){}
      const canCopy=!!(navigator.clipboard?.write&&typeof ClipboardItem==='function');
      share.hidden=false;
      share.textContent=canShare?'Chia sẻ ảnh':canCopy?'Sao chép ảnh':'Lưu ảnh để chia sẻ';
      const downloadImage=message=>{
        const url=URL.createObjectURL(image.file),link=document.createElement('a');
        link.href=url;link.download=image.file.name;link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        status.textContent=message;
      };
      share.onclick=async()=>{
        if(canShare){
          try{await navigator.share({files:[image.file]});status.textContent='Đã gửi ảnh tới ứng dụng chia sẻ.'}
          catch(error){if(error.name!=='AbortError')status.textContent='Không thể chia sẻ trên thiết bị này. Hãy tải ảnh PNG.'}
        }else if(canCopy){
          try{
            await navigator.clipboard.write([new ClipboardItem({'image/png':image.file})]);
            status.textContent='Đã sao chép ảnh PNG. Hãy dán ảnh vào ứng dụng bạn muốn đăng.';
          }catch(error){downloadImage('Không thể sao chép; ảnh PNG đã được tải về để bạn đăng lên nền tảng mình chọn.')}
        }else downloadImage('Ảnh PNG đã được tải về để bạn đăng lên nền tảng mình chọn.');
      };
      download.onclick=()=>downloadImage('Ảnh PNG đã tải về để bạn đăng lên nền tảng mình chọn.');
      status.textContent=canShare?'Chọn Chia sẻ ảnh để gửi PNG qua ứng dụng trên thiết bị.':
        canCopy?'Chọn Sao chép ảnh, rồi dán vào ứng dụng bạn muốn đăng.':
        'Chọn Lưu ảnh để chia sẻ, rồi đăng tệp PNG lên nền tảng bạn muốn.';
    }catch(error){
      status.textContent='Không thể tạo ảnh thành tích trên trình duyệt này.';
      download.disabled=true;share.hidden=true;
    }
  }
  return {show,make};
})();
function showDeathShare(state){return DeathShare.show(state)}
