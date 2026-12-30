window.cm = {};
window.mvc = {};
mvc.model = {};
mvc.view = {};
mvc.view['/repos/repo/ide'] = async(token) => {
  console.log(token);
  var vp = document.querySelector("page.active");
  if(window.location.search.length > 0) {
    vp.querySelector(".blocks-wide").classList.add("active");
    const params = new URLSearchParams(window.location.search);
    var path = params.get("path").replace(/^\/|\/$/g, '');
    if(path) {
      var split = path.split("/");
      var owner = split[0];
      var repo = split[1];
      split.splice(0,2);
      var resource = "/" + split.join('/')
      console.log({path}, {owner, repo, resource});
      var contents = await github.repos.contents({
        owner,
        repo,
        resource
      }, {
        cache: "reload"
      });
      console.log({contents});
      if(contents.length > 0) {
        var c = 0;
        do {
          var name = contents[c].name;
          var type = contents[c].type;
          var icon = type === "dir" ? "gg-folder" : "gg-file";
          var html = `<box data-type="` + type + `"><section><ico css-width="20px"><n class="` + icon + `"></n></ico><text>` + name + `</text></section></box>`;
          vp.find(".editor-section .section-nav").insertAdjacentHTML("beforeEnd", html);
          c++;
        } while(c < contents.length);
      }
      var contents = await github.repos.contents({
        owner,
        repo,
        resource: "/index.html"
      }, {
        cache: "reload"
      });
      var html = new DOMParser().parseFromString(atob(contents.content), "text/html");
      var scripts = html.firstElementChild.querySelectorAll("script");
      var script = document.createElement("script");
      script.innerHTML = `
window.location.hash = "#/";
const { fetch: originalFetch } = window;
window.fetch = async (...args) => {
  let [resource, config] = args;
  const params = new URLSearchParams(window.parent.location.search)
  var path = params.get("path");
  var split = path.replace(/^\/|\/$/g, '').split("/");
  var owner = split[0];
  var repo = split[1];
  split.splice(0,2);
  var pathname = (resource.startsWith("/") ? "" : "/") + resource;
  const accessToken = window.parent.localStorage["github-token"]; 
  console.log(60, accessToken);

  // Request interceptor: modify the request
  if (config && config.headers) {
    config.headers.set('X-Custom-Header', 'Injected');
  }
  accessToken ? config.headers = {
      Accept: "application/vnd.github+json",
      Authorization: "token " + accessToken,
      'If-None-Match': ''
  } : null;    
  
  function isExternal(path) {
    return new URL(path, window.location.origin).origin !== window.location.origin;
  }
  if(!isExternal(resource)) {
    resource = 'https://api.github.com' + "/repos/" + owner + "/" + repo + "/contents" + pathname;
  }
  console.log(52, {resource, config}, {path, owner, repo}, {resource, ext: isExternal(resource)});


  const response = await originalFetch(resource, config);
  if (response.ok) {
    try {
      const json = await response.json();
      //JSON.parse(json);
      return new Response(atob(json.content), response);
    } catch(e) {
      console.log(89, {e, response});
      return new Response(response);    
    }
  }

  return response;
};
      `
      html.firstElementChild.prepend(script);
      var iframe = document.querySelector("iframe"); 
      iframe.contentWindow.fetch = async(event) => {
        console.log("iframe fetching", event);
      };
      iframe.src = getBlobURL(html.firstElementChild.outerHTML, 'text/html');
      console.log({html, scripts});
    }
  } else {
    vp.querySelector(".blocks-make").classList.add("active");
    
    var user = await github.user.get();
    vp.find('[data-name="owner"]').textContent = user.login;

    var orgs = await github.user.orgs({
      query: {
          per_page: 100
      }
    }, {
        cache: "reload"
    });
    if(orgs) {
        console.log(2553, {orgs});
        var o = 0;
        do {
            var clone = vp.find("template").content.firstElementChild.cloneNode(true);
            clone.find("span").textContent = orgs[o].login;
            vp.find("template").previousElementSibling.append(clone);
            o++;
        } while(o < orgs.length);
    }
  }
}
mvc.controller = {};
mvc.controller.file = async(target) => {
  var vp = document.querySelector("page.active");
  var box = target.closest("box");
  if(box) {
    var name = box.querySelector("text").textContent;
    var type = box.dataset.type;
    if(type === "dir") {
      const params = new URLSearchParams(window.location.search);
      var path = params.get("path").replace(/^\/|\/$/g, '');
      var split = path.split("/");
      var owner = split[0];
      var repo = split[1];
      split.splice(0,2);
      var resource = "/" + split.join('/') + (split.length > 0 ? "/" : "") + name;
      console.log({owner, repo, resource});
      try {
        var contents = await github.repos.contents({
          owner,
          repo,
          resource
        }, {
          cache: "reload"
        });
        console.log({contents});
        if(contents.length > 0) {
          vp.find(".editor-section .section-nav").innerHTML = "";
          var c = 0;
          do {
            var name = contents[c].name;
            var type = contents[c].type;
            var icon = type === "dir" ? "gg-folder" : "gg-file";
            var html = `<box data-type="` + type + `"><section><ico css-width="20px"><n class="` + icon + `"></n></ico><text>` + name + `</text></section></box>`;
            vp.find(".editor-section .section-nav").insertAdjacentHTML("beforeEnd", html);
            c++;
          } while(c < contents.length);
          var link = window.location.pathname + "?path=" + owner + "/" + repo + resource;
          history.pushState(link, '', link);
        }
      } catch(e) {
        
      }
    }
    else if(type === "file") {
      const params = new URLSearchParams(window.location.search);
      var path = params.get("path").replace(/^\/|\/$/g, '');
      var split = path.split("/");
      var owner = split[0];
      var repo = split[1];
      split.splice(0,2);
      var resource = "/" + split.join('/') + (split.length > 0 ? "/" : "") + name;
      console.log({path}, {owner, repo, resource});
      
      var code = document.querySelector(".section-code");
      if(code.querySelector("box[data-resource='" + resource + "']")) {
        code.querySelector(".active") ? code.querySelector(".active").classList.remove("active") : null;
        code.querySelector("box[data-resource='" + resource + "']").classList.add("active");
      } else {
        var editor = document.createElement("box");
        editor.classList.add("active");
        editor.dataset.resource = resource;
        editor.innerHTML = `<section></section>`;
        code.querySelector(".active") ? code.querySelector(".active").classList.remove("active") : null;
        code.append(editor);
        cm.html = CodeMirror(editor.firstElementChild, {  
          lineNumbers: true,    
          lineWrapping: true,
          htmlMode: true,
          mode: 'xml',   
          styleActiveLine: true,    
          matchBrackets: true    
        });
        try {
          var contents = await github.repos.contents({
            owner,
            repo,
            resource
          }, {
            cache: "reload"
          });
          var content = atob(contents.content);
          console.log({contents, content});
          cm.html.setValue(content);
        } 
        catch(e) {
          
        }
      }
    }
  }
};
mvc.controller.tool = (target) => {
  var box = target.closest("box");
  if(box) {
    box.parentNode.querySelector("box.active").classList.remove("active");
    box.classList.add("active");
    box.closest(".editor-header").nextElementSibling.querySelector("card.active").classList.remove("active");
    box.closest(".editor-header").nextElementSibling.querySelectorAll("card")[box.index()].classList.add("active");
  }
}
mvc.controller.logout = () => {
  localStorage.removeItem('github-token');
  document.body.removeAttribute('auth');
}
mvc.controller.token = async(event) => {
  event.preventDefault();
  var githubToken = event.target.querySelector('input[type="password"]').value;
  try {
    var user = await github.users.token(githubToken);
    console.log("Checking token... ", {githubToken, user});
    localStorage.setItem('github-token', githubToken);
    document.body.setAttribute("auth", githubToken);
    mvc.view['/repos/repo/ide'](githubToken);
  } catch(e) {
    console.log(23, {e});
    alert('Invalid Access Token');
  }
};
document.addEventListener("DOMContentLoaded", async() => {  
  var githubToken = localStorage.getItem("github-token");
  if(githubToken) {
    document.body.setAttribute("auth", githubToken);   
  }
  mvc.view['/repos/repo/ide'](githubToken); 
});

function getBlobURL(code, type) {
  const blob = new Blob([code], { type });
  return URL.createObjectURL(blob);
}

function getPageURL(html,css,js) {
  const cssURL = getBlobURL(css, 'text/css');
  const jsURL = getBlobURL(js, 'text/javascript');
  const source = `
    <html>
      <head>
        ${css && `<link rel="stylesheet" type="text/css" href="${cssURL}" />`}
        ${js && `<script src="${jsURL}">${atob('PC9zY3JpcHQ+')}`}
      </head>
      <body>
        ${html || ''}
      </body>
    </html>
  `;
  return getBlobURL(source, 'text/html');
}

function pvw() {
  dom.iframe.code.doc = document.getElementById("iframe-code").contentDocument;
  dom.iframe.code.head = document.getElementById("iframe-code").contentDocument.querySelector('head');
  dom.iframe.code.head.innerHTML = '<style id="style"></style>';
  dom.iframe.code.style = dom.iframe.code.head.querySelector('style');
  dom.iframe.code.body = document.getElementById("iframe-code").contentDocument.querySelector('body');
}

function upd() {
  pvw();
  var html = cm.html.getValue();
  var css = cm.css.getValue();
  var js = cm.js.getValue();
  var page = getPageURL(html,css,js);
  dom.iframe.code.style.textContent = css;
  dom.iframe.code.elem.src = page;
}