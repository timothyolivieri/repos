window.mvc = {};
mvc.model = {};
mvc.view = {};
mvc.view['/repos/repo/ide'] = async(token) => {
  console.log(token);
  var vp = document.querySelector("page.active");
  if(window.location.search.length > 0) {
    vp.querySelector(".blocks-wide").classList.add("active");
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
document.addEventListener("DOMContentLoaded", () => {
  var githubToken = localStorage.getItem("github-token");
  if(githubToken) {
    document.body.setAttribute("auth", githubToken);   
  }
  mvc.view['/repos/repo/ide'](githubToken); 
});
