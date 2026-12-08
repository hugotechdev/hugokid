var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
HK.screens.registration = (el) => {
  var _a, _b;
  const user = Net.user();
  const parent = user.role === "parent";
  const tutor = ((_a = user.school) == null ? void 0 : _a.type) === "tutor";
  const body = dash(el, "Complete registration", "", '<p role="status">Loading your registration…</p>', false);
  const token = Net.token();
  const needsPin = parent && !((_b = Store.parent()) == null ? void 0 : _b.pinHash);
  Net.get("/api/registration").then(({ draft, levels, grades, ages = Array.from({ length: 11 }, (_, index) => index + 3) }) => {
    var _a2, _b2, _c, _d, _e, _f, _g;
    if (!el.isConnected) return;
    const emptyChild = () => ({ name: "", age: "", grade: "", avatar: "", religion: "values", faithOn: true, needs: [] });
    let children = ((_a2 = draft.children) == null ? void 0 : _a2.length) ? draft.children : [emptyChild()];
    const escape = (value) => esc(value || "");
    const ageLabel = (age) => age === ages[ages.length - 1] ? age + "+" : String(age);
    function childFields(child, i) {
      return '<fieldset class="card registration-child">\n        <legend>Child '.concat(i + 1, '</legend>\n        <label class="label" for="child-name-').concat(i, '">Full name</label>\n        <input class="field" id="child-name-').concat(i, '" data-field="name" maxlength="100" value="').concat(escape(child.name), '" required>\n        <label class="label" for="child-age-').concat(i, '">Age (years)</label>\n        <select class="field" id="child-age-').concat(i, '" data-field="age" required><option value="">Choose age</option>\n          ').concat(ages.map((age) => '<option value="'.concat(age, '" ').concat(age === Number(child.age) ? "selected" : "", ">").concat(ageLabel(age), "</option>")).join(""), '\n        </select>\n        <label class="label" for="child-grade-').concat(i, '">Grade</label>\n        <select class="field" id="child-grade-').concat(i, '" data-field="grade" required><option value="">Choose grade</option>\n          ').concat(grades.map((grade, j) => '<option value="'.concat(esc(grade), '" ').concat(grade === child.grade ? "selected" : "", ">").concat(esc(j ? T(grade) : "Not in school yet"), "</option>")).join(""), '\n        </select>\n        <fieldset class="registration-levels">\n          <legend>Child avatar</legend>\n          <div class="avatar-pick chips">').concat(KID_AVATARS.map((id, index) => {
        const selected = id === (child.avatar || KID_AVATARS[i % KID_AVATARS.length]);
        return '<label><input type="radio" name="avatar-'.concat(i, '" data-field="avatar" value="').concat(id, '" ').concat(selected ? "checked" : "", ' aria-label="Avatar ').concat(index + 1, '">').concat(kidAvatar({ avatar: id, color: AVATAR_COLORS[index] }, 44), "</label>");
      }).join(""), '</div>\n        </fieldset>\n        <fieldset class="registration-levels">\n          <legend>Faith and values</legend>\n          <label><input type="checkbox" data-faith ').concat(child.faithOn !== false ? "checked" : "", '> Include the faith and values section</label>\n          <label class="label" for="child-faith-').concat(i, '">Faith or values preference</label>\n          <select class="field" id="child-faith-').concat(i, '" data-field="religion">\n            ').concat(Object.entries(RELIGIONS).map(([id, choice]) => '<option value="'.concat(id, '" ').concat(id === (child.religion || "values") ? "selected" : "", ">").concat(esc(T(choice.name)), "</option>")).join(""), '\n          </select>\n        </fieldset>\n        <fieldset class="registration-levels">\n          <legend>Learning support (optional)</legend>\n          ').concat(Object.entries(NEEDS).map(([id, label]) => {
        var _a3;
        return '<label><input type="checkbox" data-need value="'.concat(id, '" ').concat(((_a3 = child.needs) == null ? void 0 : _a3.includes(id)) ? "checked" : "", "> ").concat(esc(T(label)), "</label>");
      }).join(""), "\n        </fieldset>\n        ").concat(children.length > 1 ? '<button type="button" class="btn ghost small" data-remove="'.concat(i, '">Remove child</button>') : "", "\n      </fieldset>");
    }
    body.innerHTML = '<form class="card registration-form">\n      <h2>'.concat(esc(user.name), "</h2><p>").concat([user.phone, user.email].filter(Boolean).map(esc).join(" · "), "</p>\n      ").concat(parent ? '<h3>Children</h3><div id="registration-children"></div><button type="button" class="btn ghost small" id="add-child">Add another child</button>' : '\n        <label class="label" for="registration-name">'.concat(tutor ? "Tutor or tuition centre name" : "School name", '</label>\n        <input class="field" id="registration-name" maxlength="100" value="').concat(escape((_c = draft.name) != null ? _c : (_b2 = user.school) == null ? void 0 : _b2.name), '" required>\n        <label class="label" for="registration-region">Region</label><input class="field" id="registration-region" maxlength="80" value="').concat(escape((_e = draft.region) != null ? _e : (_d = user.school) == null ? void 0 : _d.region), '" required>\n        <label class="label" for="registration-district">District</label><input class="field" id="registration-district" maxlength="80" value="').concat(escape((_g = draft.district) != null ? _g : (_f = user.school) == null ? void 0 : _f.district), '" required>\n        <fieldset class="registration-levels"><legend>Classes taught</legend>').concat(levels.map((level) => {
      var _a3, _b3, _c2;
      return '<label><input type="checkbox" name="level" value="'.concat(esc(level), '" ').concat(((_c2 = (_b3 = draft.levels) != null ? _b3 : (_a3 = user.school) == null ? void 0 : _a3.levels) != null ? _c2 : []).includes(level) ? "checked" : "", "> ").concat(esc(T(level)), "</label>");
    }).join(""), '</fieldset>\n        <label class="label" for="registration-count">Number of students</label><input class="field" id="registration-count" type="number" min="1" max="10000" value="').concat(escape(draft.studentCount), '" required>\n      '), "\n      ").concat(needsPin ? '<fieldset class="card registration-levels">\n        <legend>Parent PIN</legend>\n        <p>Use this PIN to open the parent area on this device and approve extra time.</p>\n        <label class="label" for="registration-pin">Create a 4-digit PIN</label>\n        <input class="field" id="registration-pin" type="password" inputmode="numeric" autocomplete="new-password" minlength="4" maxlength="4" pattern="[0-9]{4}" required>\n        <label class="label" for="registration-pin-confirm">Confirm PIN</label>\n        <input class="field" id="registration-pin-confirm" type="password" inputmode="numeric" autocomplete="new-password" minlength="4" maxlength="4" pattern="[0-9]{4}" required>\n      </fieldset>' : "", '\n      <p id="registration-message" role="status"></p>\n      <div class="chips registration-actions">\n        <button class="btn" type="submit">Complete registration</button>\n        <button class="btn ghost" type="button" id="registration-signout">Sign out</button>\n      </div></form>');
    const form = $("form", body);
    const message = $("#registration-message", form);
    const readChildren = () => $$(".registration-child", form).map((card) => __spreadProps(__spreadValues({}, Object.fromEntries($$("[data-field]:not([type=radio]), [data-field][type=radio]:checked", card).map((input) => [input.dataset.field, input.value.trim()]))), {
      faithOn: $("[data-faith]", card).checked,
      needs: $$("[data-need]:checked", card).map((input) => input.value)
    }));
    const drawChildren = () => {
      $("#registration-children", form).innerHTML = children.map(childFields).join("");
      $("#add-child", form).disabled = children.length >= 25;
      $$("[data-remove]", form).forEach((button) => button.onclick = () => {
        children = readChildren();
        children.splice(+button.dataset.remove, 1);
        drawChildren();
      });
    };
    if (parent) {
      drawChildren();
      $("#add-child", form).onclick = () => {
        children = [...readChildren(), emptyChild()];
        drawChildren();
        $(".registration-child:last-child input", form).focus();
      };
    }
    const collect = () => parent ? { children: readChildren() } : {
      name: $("#registration-name", form).value.trim(),
      region: $("#registration-region", form).value.trim(),
      district: $("#registration-district", form).value.trim(),
      studentCount: $("#registration-count", form).value,
      levels: $$("input[name=level]:checked", form).map((input) => input.value)
    };
    async function completeRegistration(button, data, pin) {
      if (button.disabled) return;
      button.disabled = true;
      message.textContent = "";
      try {
        const pinHash = pin ? await hashPin(pin) : null;
        if (!el.isConnected || Net.token() !== token) return;
        const result = await Net.put("/api/registration", __spreadProps(__spreadValues({}, data), { complete: true }));
        if (Net.token() !== token) return;
        if (pinHash) Store.saveParent(__spreadProps(__spreadValues({
          created: Date.now(),
          settings: {},
          terms: { v: TERMS_VERSION, at: Date.now() }
        }, Store.parent()), {
          pinHash
        }));
        if (!el.isConnected) return;
        Net.acceptSession(token, result.user);
        routeByRole();
      } catch (error) {
        message.textContent = error.message;
        toast(error.message);
      } finally {
        button.disabled = false;
      }
    }
    $("#registration-signout", form).onclick = () => {
      Net.logout();
      routeByRole();
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      const data = collect();
      if (!parent && !data.levels.length) {
        message.textContent = "Choose at least one class.";
        return;
      }
      const pin = needsPin ? $("#registration-pin", form).value : "";
      if (needsPin && (!/^[0-9]{4}$/.test(pin) || pin !== $("#registration-pin-confirm", form).value)) {
        message.textContent = "Enter the same 4-digit PIN in both fields.";
        return;
      }
      completeRegistration($("button[type=submit]", form), data, pin);
    };
  }).catch((error) => {
    if (el.isConnected) body.innerHTML = errBox(error);
  });
};
