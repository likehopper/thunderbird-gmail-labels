const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const select = {
  value: "",
  options: [],
  replaceChildren() { this.options = []; this.value = ""; },
  append(option) { this.options.push(option); },
};
const search = { value: "" };
const source = fs.readFileSync(path.join(__dirname, "../extension/filter/filter.js"), "utf8");
const context = vm.createContext({
  document: {
    getElementById: id => ({ label: select, labelSearch: search })[id],
    createElement: () => ({}),
  },
  location: { search: "" },
  URLSearchParams,
  translate: key => key,
});
vm.runInContext(source.slice(0, source.lastIndexOf("(async () => {")), context);

test("label search filters names and keeps the selected label", () => {
  vm.runInContext(`userLabels = [
    { id: "a", name: "Dossiers/Administratif" },
    { id: "b", name: "Dossiers/Banque" },
    { id: "c", name: "Vacances" },
  ]; filterLabelOptions("c")`, context);
  search.value = "BAN";
  vm.runInContext("filterLabelOptions()", context);
  assert.deepEqual(select.options.map(option => option.value), ["", "b", "c"]);
  assert.equal(select.value, "c");

  select.value = "b";
  search.value = "";
  vm.runInContext("filterLabelOptions()", context);
  assert.deepEqual(select.options.map(option => option.value), ["", "a", "b", "c"]);
  assert.equal(select.value, "b");
});
