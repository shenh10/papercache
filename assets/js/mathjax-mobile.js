/**
 * MathJax 移动端优化脚本
 * 提供更好的移动端数学公式渲染体验
 */

(function() {
  'use strict';
  
  // 检测是否为移动设备
  function isMobile() {
    return window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }
  
  // 移动端MathJax配置
  function configureMathJaxForMobile() {
    if (!window.MathJax) return;
    
    // 不在这里改 MathJax.config:本脚本在 DOMContentLoaded 才跑,那时
    // 输出 jax 已经按 head.html 里的配置建好了,改它不起作用。(而且
    // chtml.linebreaks 是 MathJax 2 的选项名,MathJax 3 并不认。)
    // 需要调渲染参数就改 head.html 里 window.MathJax 的声明。

    // 添加移动端样式
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        /* 同上:只给 display 公式,不给行内公式 */
        mjx-container[display="true"] {
          max-width: 100% !important;
          overflow-x: auto !important;
          overflow-y: hidden !important;
        }
        
        .MathJax_Display {
          margin: 1em 0 !important;
          padding: 0.5em !important;
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch !important;
        }
        
        .MathJax_SVG {
          max-width: 100% !important;
          height: auto !important;
        }
        
        /* 长公式滚动优化 */
        .MathJax_Display .MathJax {
          white-space: nowrap !important;
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch !important;
        }
      }
      
      @media (max-width: 480px) {
        .MathJax {
          font-size: 0.8em !important;
          line-height: 1.2 !important;
        }
        
        .MathJax_Display {
          margin: 0.8em 0 !important;
          padding: 0.3em !important;
        }
      }
    `;
    document.head.appendChild(style);
  }
  
  // 处理数学公式的触摸滚动
  function enhanceMathScrolling() {
    if (!isMobile()) return;
    
    // 只有 display 公式需要横向滚动。`.MathJax` 是 MathJax 3 给每个
    // mjx-container 都加的类,inline 公式也有它;给行内盒加 overflow 既
    // 无用(CSS 的 overflow 对非替换的 display:inline 元素不生效)又会让
    // 意图失真。display 公式唯一可靠的标志是 display="true" 属性。
    const mathElements = document.querySelectorAll(
      'mjx-container[display="true"], .MathJax_Display');
    mathElements.forEach(element => {
      // 添加触摸滚动支持
      element.style.webkitOverflowScrolling = 'touch';
      element.style.overflowX = 'auto';
      
      // 添加滚动指示器
      if (element.scrollWidth > element.clientWidth) {
        element.style.background = 'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.1) 100%)';
        element.style.backgroundSize = '20px 100%';
        element.style.backgroundRepeat = 'no-repeat';
        element.style.backgroundPosition = 'right';
      }
    });
  }
  
  // 监听窗口大小变化
  function handleResize() {
    if (isMobile()) {
      configureMathJaxForMobile();
      enhanceMathScrolling();
    }
  }
  
  // 初始化
  function init() {
    if (isMobile()) {
      configureMathJaxForMobile();
      
      // 等待MathJax加载完成
      if (window.MathJax && window.MathJax.startup) {
        MathJax.startup.promise.then(() => {
          enhanceMathScrolling();
        });
      } else {
        // 如果MathJax还没加载，等待它加载
        const checkMathJax = setInterval(() => {
          if (window.MathJax && window.MathJax.startup) {
            clearInterval(checkMathJax);
            MathJax.startup.promise.then(() => {
              enhanceMathScrolling();
            });
          }
        }, 100);
        
        // 10秒后停止检查
        setTimeout(() => clearInterval(checkMathJax), 10000);
      }
    }
    
    // 监听窗口大小变化
    window.addEventListener('resize', handleResize);
  }
  
  // 页面加载完成后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
  // 导出函数供外部使用
  window.MathJaxMobile = {
    configure: configureMathJaxForMobile,
    enhance: enhanceMathScrolling,
    isMobile: isMobile
  };
})();




