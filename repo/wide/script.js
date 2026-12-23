window.mvc = {};
mvc.model = {};
mvc.view = {};
mvc.view['/repos/repo/wide'] = async(token) => {
  console.log(token);
  var vp = document.querySelector("page.active");
  if(window.location.search.length > 0) {
    vp.querySelector(".blocks-wide").classList.add("active");
  } else {
    vp.querySelector(".blocks-make").classList.add("active");    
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
    mvc.view['/repos/repo/wide'](githubToken);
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
  mvc.view['/repos/repo/wide'](githubToken); 
});
