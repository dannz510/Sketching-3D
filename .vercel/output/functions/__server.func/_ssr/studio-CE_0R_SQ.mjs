import { i as __toESM } from "../_runtime.mjs";
import { L as require_react, R as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Route } from "./router-brLWl_2D.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio-CE_0R_SQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StudioPage() {
	const { id } = Route.useSearch();
	const [App, setApp] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		import("./StudioApp-BfmXy0mY.mjs").then((m) => {
			setApp(() => m.StudioApp);
		});
	}, []);
	if (!App) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid h-dvh place-items-center bg-bg text-sm text-muted",
		children: "Opening studio…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, { projectId: id });
}
//#endregion
export { StudioPage as component };
