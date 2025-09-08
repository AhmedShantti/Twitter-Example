from django.views.generic import  DetailView, TemplateView
from django.views.generic.edit import CreateView
from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import render, get_object_or_404, redirect, reverse
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseRedirect
from django.db.models import Q
from django.contrib.auth.decorators import login_required
from django.contrib import messages


from followers.models import Follower
from .models import Post, User

class HomePage(TemplateView):
    http_method_names = ['get']
    template_name = "feed\homepage.html"

    def dispatch(self, request, *args, **kwargs):
        self.request = request
        return super().dispatch(request, *args, **kwargs)
    
    def get_context_data(self, *args, **kwargs):
        context = super().get_context_data(*args, **kwargs)
    
        if self.request.user.is_authenticated:
            following = list(Follower.objects.filter(followed_by=self.request.user).values_list('following', flat=True))
            if not following:
                posts = Post.objects.all().order_by('-id')[0:30]
            else:
                posts = Post.objects.filter(
                    Q(author__in=following) | Q(author=self.request.user)
                ).order_by('-id')[0:30]
            
            liked_posts = self.request.user.liked_posts.values_list("id", flat=True)
        else:
            posts = Post.objects.all().order_by('-id')[0:30]
            liked_posts = []

        context['posts'] = posts
        context['liked_posts'] = liked_posts  # 👈 add this
        return context



class PostDetailView(DetailView):
    http_method_names = ['get']
    template_name = "feed\detail.html"
    model = Post
    context_object_name = "post"
    
class CreateNewPost(LoginRequiredMixin, CreateView):
    template_name = "feed\create.html"
    model = Post
    fields = ['text']
    success_url = "/"
    
    def dispatch(self, request, *args, **kwargs):
        self.request = request
        return super().dispatch(request, *args, **kwargs)
    
    def form_valid(self, form):
        obj = form.save(commit=False)
        obj.author = self.request.user
        obj.save()
        return super().form_valid(form)
    
    def post(self, request, *args, **kwargs):
        post = Post.objects.create(
            text = request.POST.get("text"),
            author = request.user,
            
            )
        return render(
            request,
            "includes/post.html",
            {
                "post": post,
                "show_detail_link": True,

            },
            content_type = "application/html"
        )
        
    
    
    

@login_required
def post_like(request, pk):
    post = get_object_or_404(Post, pk=pk)
    user = request.user

    if post.likes.filter(pk=user.pk).exists():
        post.likes.remove(user)
        liked = False
    else:
        post.likes.add(user)
        liked = True

    return JsonResponse({
        "liked": liked,
        "count": post.likes.count(),
    })



