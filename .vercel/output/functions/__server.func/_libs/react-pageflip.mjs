import { R as React, r as reactExports } from "./react.mjs";
import { p as pageFlip_browserExports } from "./page-flip.mjs";
const HTMLFlipBookForward = React.forwardRef((props, ref) => {
  const htmlElementRef = reactExports.useRef(null);
  const childRef = reactExports.useRef([]);
  const pageFlip = reactExports.useRef();
  const [pages, setPages] = reactExports.useState([]);
  reactExports.useImperativeHandle(ref, () => ({
    pageFlip: () => pageFlip.current
  }));
  const refreshOnPageDelete = reactExports.useCallback(() => {
    if (pageFlip.current) {
      pageFlip.current.clear();
    }
  }, []);
  const removeHandlers = reactExports.useCallback(() => {
    const flip = pageFlip.current;
    if (flip) {
      flip.off("flip");
      flip.off("changeOrientation");
      flip.off("changeState");
      flip.off("init");
      flip.off("update");
    }
  }, []);
  reactExports.useEffect(() => {
    childRef.current = [];
    if (props.children) {
      const childList = React.Children.map(props.children, (child) => {
        return React.cloneElement(child, {
          ref: (dom) => {
            if (dom) {
              childRef.current.push(dom);
            }
          }
        });
      });
      if (!props.renderOnlyPageLengthChange || pages.length !== childList.length) {
        if (childList.length < pages.length) {
          refreshOnPageDelete();
        }
        setPages(childList);
      }
    }
  }, [props.children]);
  reactExports.useEffect(() => {
    const setHandlers = () => {
      const flip = pageFlip.current;
      if (flip) {
        if (props.onFlip) {
          flip.on("flip", (e) => props.onFlip(e));
        }
        if (props.onChangeOrientation) {
          flip.on("changeOrientation", (e) => props.onChangeOrientation(e));
        }
        if (props.onChangeState) {
          flip.on("changeState", (e) => props.onChangeState(e));
        }
        if (props.onInit) {
          flip.on("init", (e) => props.onInit(e));
        }
        if (props.onUpdate) {
          flip.on("update", (e) => props.onUpdate(e));
        }
      }
    };
    if (pages.length > 0 && childRef.current.length > 0) {
      removeHandlers();
      if (htmlElementRef.current && !pageFlip.current) {
        pageFlip.current = new pageFlip_browserExports.PageFlip(htmlElementRef.current, props);
      }
      if (!pageFlip.current.getFlipController()) {
        pageFlip.current.loadFromHTML(childRef.current);
      } else {
        pageFlip.current.updateFromHtml(childRef.current);
      }
      setHandlers();
    }
  }, [pages]);
  return React.createElement("div", { ref: htmlElementRef, className: props.className, style: props.style }, pages);
});
const HTMLFlipBook = React.memo(HTMLFlipBookForward);
export {
  HTMLFlipBook as H
};
